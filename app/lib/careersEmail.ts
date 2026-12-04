import { Resend } from "resend";
import { QUESTIONS, roleLabel, type Application } from "./careers";

/**
 * Emails the team about a stored job application.
 *
 * Env:
 *   RESEND_API_KEY  required to send; without it applications are stored but no email goes out
 *   CAREERS_TO      optional, defaults to REQUESTS_TO, then contact@eigensu.in
 *   REQUESTS_FROM   optional sender, defaults to requests@eigensu.in (the domain must be verified in Resend)
 */
const TO = process.env.CAREERS_TO || process.env.REQUESTS_TO || "contact@eigensu.in";
const FROM = process.env.REQUESTS_FROM || "Eigensu requests <requests@eigensu.in>";

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function sendApplicationEmail(app: Application): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info(`[careers] RESEND_API_KEY not set; application ${app.id} stored without an email`);
    return false;
  }

  const role = roleLabel(app.role);
  const rows: [string, string][] = [
    ["Role", role],
    ["Name", app.name],
    ["Email", app.email],
    ["Phone", app.phone],
    ["Education", `${app.education} (${app.graduationYear})`],
    ["GitHub", app.links.github],
    ["LinkedIn", app.links.linkedin],
    ["Resume", app.links.resume],
    ...(app.links.portfolio ? ([["Portfolio", app.links.portfolio]] as [string, string][]) : []),
    ["Next.js", `${app.skills.nextjs}/5`],
    ["FastAPI", `${app.skills.fastapi}/5`],
    ["TypeScript", app.skills.typescript],
    ["AI tools", app.skills.aiTools.join(", ") || "None listed"],
    ["6-month commitment", app.logistics.sixMonths],
    ["Can start", app.logistics.start],
    ["Hours", app.logistics.hours],
    ["Received", new Date(app.receivedAt).toUTCString()],
    ["Application ID", app.id],
  ];
  const answers = QUESTIONS.filter((q) => app.answers[q.key]).map((q) => [q.label, app.answers[q.key]] as const);

  const text = [
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    ...answers.flatMap(([q, a]) => [`${q}:`, a, ""]),
    "Reply to this email to answer them directly.",
  ].join("\n");

  const cell = (k: string, v: string) =>
    /^https?:\/\//.test(v) ? `<a href="${esc(v)}" style="color:#3D5BD9">${esc(v)}</a>` : k === "Email" ? `<a href="mailto:${esc(v)}" style="color:#3D5BD9">${esc(v)}</a>` : esc(v);

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#F5F0E6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#3B0A22">
<div style="max-width:640px;margin:0 auto;background:#FFFFFF;border:2px solid #3B0A22;border-radius:18px;overflow:hidden">
  <div style="background:#3B0A22;color:#FBF3E4;padding:18px 22px;font-size:13px;letter-spacing:.08em;text-transform:uppercase">New application · ${esc(role)}</div>
  <div style="padding:22px">
    <table style="border-collapse:collapse;width:100%;font-size:14px">
      ${rows.map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#765C67;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;word-break:break-word">${cell(k, v)}</td></tr>`).join("")}
    </table>
    ${answers.map(([q, a]) => `<h3 style="margin:22px 0 8px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#765C67">${esc(q)}</h3><div style="white-space:pre-wrap;font-size:14px;line-height:1.6;background:#FAF7F2;border-radius:12px;padding:14px">${esc(a)}</div>`).join("")}
    <p style="margin:22px 0 0;font-size:13px;color:#765C67">Reply to this email to answer ${esc(app.name)} directly.</p>
  </div>
</div></body></html>`;

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send(
    {
      from: FROM,
      to: TO,
      replyTo: app.email,
      subject: `Application: ${role}, ${app.name}`,
      text,
      html,
      tags: [{ name: "type", value: "job_application" }],
    },
    { idempotencyKey: `application-${app.id}` },
  );
  if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
  return true;
}
