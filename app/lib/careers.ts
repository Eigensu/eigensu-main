/**
 * Open roles and the job application shape, shared by the careers page
 * (app/pages/Careers.tsx) and the API route that receives applications
 * (app/api/careers/route.ts). To open or close a role, edit ROLES.
 */

export type Role = {
  id: string;
  title: string;
  summary: string;
  facts: string[];
  /** Optional highlighted note shown under the summary, e.g. who the role suits best. */
  tip?: string;
  youWill: string[];
  weLookFor: string[];
};

export const ROLES: Role[] = [
  {
    id: "full-stack-developer",
    title: "Full-stack developer",
    summary:
      "Build and run the systems we ship for clients and for our own products: Dishigen, Inventory and Recruiter.",
    facts: ["Next.js · TypeScript · FastAPI", "Part-time (20 hrs) or full-time (40 hrs)", "6-month commitment", "Mumbai, India"],
    youWill: [
      "Ship features to systems clients use every day, not demos",
      "Work across the stack: Next.js front ends, FastAPI services, the integrations between them",
      "Use AI coding tools as part of a reviewed, tested workflow",
      "Deploy, watch and roll back your own changes",
    ],
    weLookFor: [
      "TypeScript and Next.js work we can read on GitHub",
      "Some Python, ideally FastAPI",
      "A project you can explain end to end, including what broke",
      "Clear writing: most of our work starts as a written brief",
    ],
  },
  {
    id: "intern",
    title: "Software engineering intern",
    summary:
      "Learn by shipping. Work beside our developers on real features for client systems and our own products, with a reviewer on every change.",
    tip: "Preferably for 2nd/3rd-year B.Tech engineering students.",
    // TO CONFIRM with the team: hours, duration and location are placeholders
    // copied from the developer role. Add stipend or remote/on-site here once decided.
    facts: ["Next.js · TypeScript · FastAPI", "Part-time (20 hrs) or full-time (40 hrs)", "6-month internship", "Mumbai, India"],
    youWill: [
      "Build real, scoped features in Next.js and FastAPI, reviewed by a senior developer",
      "Fix bugs and write tests on systems clients use every day",
      "Learn our AI-assisted workflow: write a brief, build, review, test",
      "Ship to production with help, and see how we watch and roll back",
    ],
    weLookFor: [
      "Code on GitHub we can read: college projects and side projects count",
      "Some JavaScript or TypeScript; Python is a bonus",
      "Curiosity, and the habit of asking when you're stuck",
      "Clear writing: you'll explain what you built and why",
    ],
  },
  {
    id: "fde-intern",
    title: "Forward deployed engineer (FDE) intern",
    summary:
      "Work with our clients, not just for them. Sit in on client calls, understand the problem, and build the solution that fixes it, with a reviewer on every change.",
    tip: "Preferably for 2nd/3rd-year B.Tech engineering students.",
    // TO CONFIRM with the team: hours, duration and location are placeholders
    // copied from the developer role. Add stipend or remote/on-site here once decided.
    facts: ["Client-facing", "Next.js · TypeScript · FastAPI", "Part-time (20 hrs) or full-time (40 hrs)", "6-month internship", "Mumbai, India"],
    youWill: [
      "Join client calls, ask good questions and write up what they actually need",
      "Turn that brief into a working solution: setups, integrations and small features",
      "Demo what you built to the client, take feedback and iterate",
      "Learn our AI-assisted workflow: write a brief, build, review, test",
    ],
    weLookFor: [
      "Code on GitHub we can read: college projects and side projects count",
      "Some JavaScript or TypeScript; Python is a bonus",
      "Confidence explaining technical things to people who aren't technical",
      "Clear writing: you'll explain what you built and why",
    ],
  },
];

/** "open" is the open application, for anyone whose role isn't listed. */
export const ROLE_OPTIONS = [...ROLES.map((r) => ({ value: r.id, label: r.title })), { value: "open", label: "Open application" }];

export const PROFICIENCY = ["1", "2", "3", "4", "5"] as const;
export const EXPERIENCE = ["Beginner", "Intermediate", "Advanced", "Expert"] as const;
export const AVAILABILITY = ["Immediately", "Within 1 week", "Within 2 weeks", "Within 1 month"] as const;
export const HOURS = ["Part-time (20 hrs)", "Full-time (40 hrs)"] as const;
export const AI_TOOLS = ["Cursor", "GitHub Copilot", "Supermaven", "Windsurf", "Other"] as const;

export const QUESTIONS = [
  { key: "project", label: "A project you're proud of", hint: "What it did, the part you built, and what you'd change now." },
  { key: "agentic", label: "Working with AI tools", hint: "How you'd set up an AI-assisted workflow for a small product team, and where you'd keep a human in the loop." },
  { key: "devops", label: "Shipping safely", hint: "How you deploy, roll back and notice when something breaks in production." },
  { key: "challenge", label: "Anything else we should see", hint: "A link to a technical challenge, a write-up, or a short answer. Optional." },
] as const;

export type QuestionKey = (typeof QUESTIONS)[number]["key"];

export type Application = {
  id: string;
  receivedAt: string;
  role: string;
  name: string;
  email: string;
  phone: string;
  education: string;
  graduationYear: string;
  links: { github: string; linkedin: string; resume: string; portfolio: string };
  skills: { nextjs: string; fastapi: string; typescript: string; aiTools: string[] };
  answers: Record<QuestionKey, string>;
  logistics: { sixMonths: string; start: string; hours: string };
};

export function roleLabel(id: string) {
  return ROLE_OPTIONS.find((r) => r.value === id)?.label ?? "Open application";
}
