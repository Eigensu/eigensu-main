import { put } from "@vercel/blob";
import { checkBotId } from "botid/server";
import { after } from "next/server";
import {
  AI_TOOLS,
  AVAILABILITY,
  EXPERIENCE,
  HOURS,
  PROFICIENCY,
  QUESTIONS,
  ROLE_OPTIONS,
  type Application,
  type QuestionKey,
} from "../../lib/careers";
import { sendApplicationEmail } from "../../lib/careersEmail";

/**
 * POST /api/careers - receives a job application from /careers.
 * Every application is written to the private Blob store first
 * (applications/<date>/<id>.json), so nothing is lost if the email fails.
 * The email to the team goes out after the response is sent.
 */

const FALLBACK = "We couldn't save your application. Please email it to contact@eigensu.in instead.";

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function oneOf<T extends string>(value: unknown, options: readonly T[]): T | "" {
  return typeof value === "string" && (options as readonly string[]).includes(value) ? (value as T) : "";
}

function url(value: unknown, host?: string) {
  const raw = text(value, 500);
  if (!raw) return "";
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    if (host && u.hostname !== host && !u.hostname.endsWith(`.${host}`)) return "";
    return u.toString();
  } catch {
    return "";
  }
}

function bad(error: string) {
  return Response.json({ error }, { status: 400 });
}

export async function POST(request: Request) {
  const { isBot } = await checkBotId();
  if (isBot) return Response.json({ error: "We couldn't verify this request. Please reload the page and try again." }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return bad("Invalid application.");
  }

  // Honeypot: real visitors never see the "website" field.
  if (text(body.website, 200)) return Response.json({ ok: true });

  const name = text(body.name, 120);
  const email = text(body.email, 200);
  const phone = text(body.phone, 30);
  if (!name) return bad("Add your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Add a valid email so we can reply.");
  if (!/^\+?[\d\s()-]{7,20}$/.test(phone)) return bad("Add a phone number we can reach you on.");

  const education = text(body.education, 200);
  const graduationYear = text(body.graduationYear, 4);
  if (!education) return bad("Add your college or last place of study.");
  if (!/^(19[89]\d|20[0-4]\d)$/.test(graduationYear)) return bad("Add your graduation year, e.g. 2026.");

  const links = {
    github: url(body.github, "github.com"),
    linkedin: url(body.linkedin, "linkedin.com"),
    resume: url(body.resume),
    portfolio: url(body.portfolio),
  };
  if (!links.github) return bad("Add your GitHub profile link (github.com/…).");
  if (!links.linkedin) return bad("Add your LinkedIn profile link (linkedin.com/in/…).");
  if (!links.resume) return bad("Add a link to your resume that anyone with the link can view.");

  const skills = {
    nextjs: oneOf(body.nextjs, PROFICIENCY),
    fastapi: oneOf(body.fastapi, PROFICIENCY),
    typescript: oneOf(body.typescript, EXPERIENCE),
    aiTools: Array.isArray(body.aiTools) ? body.aiTools.filter((t): t is string => (AI_TOOLS as readonly string[]).includes(t as string)) : [],
  };
  if (!skills.nextjs || !skills.fastapi || !skills.typescript) return bad("Rate your Next.js, FastAPI and TypeScript experience.");

  const answersIn = (body.answers ?? {}) as Record<string, unknown>;
  const answers = Object.fromEntries(QUESTIONS.map((q) => [q.key, text(answersIn[q.key], 4000)])) as Record<QuestionKey, string>;
  if (!answers.project || !answers.agentic || !answers.devops) return bad("Answer the three required questions.");

  const logistics = {
    sixMonths: oneOf(body.sixMonths, ["Yes", "No"] as const),
    start: oneOf(body.start, AVAILABILITY),
    hours: oneOf(body.hours, HOURS),
  };
  if (!logistics.sixMonths || !logistics.start || !logistics.hours) return bad("Tell us when you can start and how many hours you can give.");

  const role = oneOf(body.role, ROLE_OPTIONS.map((r) => r.value)) || "open";

  const application: Application = {
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    role,
    name,
    email,
    phone,
    education,
    graduationYear,
    links,
    skills,
    answers,
    logistics,
  };

  try {
    await put(`applications/${application.receivedAt.slice(0, 10)}/${application.id}.json`, JSON.stringify(application, null, 2), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
    });
  } catch (error) {
    console.error("[careers] could not store application", error);
    return Response.json({ error: FALLBACK }, { status: 500 });
  }

  after(async () => {
    try {
      await sendApplicationEmail(application);
    } catch (error) {
      console.error(`[careers] email for ${application.id} failed; the application is still stored`, error);
    }
  });

  return Response.json({ ok: true, id: application.id });
}
