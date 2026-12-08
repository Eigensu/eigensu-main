"use client";

import { useEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { ThemeHeroSection } from "../components/ThemeHero";
import { track } from "../lib/analytics";
import { scrollToElement, scrollToId } from "../lib/scroll";
import { clearDraft, loadDraft, saveDraft } from "../lib/careersDraft";
import { AI_TOOLS, AVAILABILITY, EXPERIENCE, HOURS, PROFICIENCY, QUESTIONS, ROLES, ROLE_OPTIONS, type QuestionKey } from "../lib/careers";

const MONO = "var(--font-mono), 'Space Mono', ui-monospace, monospace";
const HEAD = "var(--font-head), 'Bricolage Grotesque', sans-serif";
const BODY = "var(--font-body), 'Instrument Sans', sans-serif";

function Eyebrow({ children, color = "var(--accent)" }: { children: ReactNode; color?: string }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 9, fontFamily: MONO, fontSize: "0.72rem", letterSpacing: "2px", textTransform: "uppercase", color, marginBottom: 18 }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: color, flexShrink: 0 }} />
      {children}
    </div>
  );
}

function useReveal(threshold = 0.08) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setOn(true); obs.disconnect(); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, on };
}

const ARROW = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 15, height: 15 }} aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/* ── What working here is like ───────────────────────────────────────────── */

const WAYS = [
  { idx: "01", title: "Real systems, in production", body: "You work on software clients run their business on, and on our own products. Your changes reach real users.", bg: "var(--wine)", fg: "var(--cream)", sub: "var(--cream)" },
  { idx: "02", title: "Small team, whole problems", body: "No ticket factory. You take a problem from the brief to the deploy, and you own it after launch.", bg: "var(--peri)", fg: "var(--cream)", sub: "var(--cream)" },
  { idx: "03", title: "AI tools, used well", body: "We build with AI coding tools every day, inside a workflow with review, tests and a human who checks the result.", bg: "var(--basil)", fg: "var(--cream)", sub: "rgba(251,243,228,0.8)" },
  { idx: "04", title: "Boring in production", body: "We deploy small, watch what we ship and roll back fast. Reliability is part of the job, not someone else's.", bg: "var(--ember)", fg: "var(--cream)", sub: "rgba(251,243,228,0.86)" },
];

const STEPS = [
  { idx: "01", title: "Apply", body: "Send the form below. It takes about 15 minutes; the written answers matter most." },
  { idx: "02", title: "We review", body: "We read every application, look at your GitHub, and reply within 3–5 business days." },
  { idx: "03", title: "Talk to the team", body: "A conversation about something you built and how you'd approach a problem of ours." },
];

/* ── Application form ────────────────────────────────────────────────────── */

type Form = {
  role: string;
  name: string;
  email: string;
  phone: string;
  education: string;
  graduationYear: string;
  github: string;
  linkedin: string;
  resume: string;
  portfolio: string;
  nextjs: string;
  fastapi: string;
  typescript: string;
  aiTools: string[];
  answers: Record<QuestionKey, string>;
  sixMonths: string;
  start: string;
  hours: string;
};

const EMPTY: Form = {
  role: ROLES[0]?.id ?? "open",
  name: "", email: "", phone: "", education: "", graduationYear: "",
  github: "", linkedin: "", resume: "", portfolio: "",
  nextjs: "", fastapi: "", typescript: "", aiTools: [],
  answers: { project: "", agentic: "", devops: "", challenge: "" },
  sixMonths: "", start: "", hours: "",
};

function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="cf-field">
      <span className="cf-label">{label}{required && <span aria-hidden="true" className="cf-req"> *</span>}</span>
      {children}
      {hint && <span className="cf-hint">{hint}</span>}
    </label>
  );
}

function Select({ value, onChange, options, placeholder, required }: { value: string; onChange: (v: string) => void; options: readonly string[] | { value: string; label: string }[]; placeholder: string; required?: boolean }) {
  return (
    <span className="cf-select">
      <select value={value} onChange={(e) => onChange(e.target.value)} required={required}>
        <option value="" disabled>{placeholder}</option>
        {options.map((o) => typeof o === "string"
          ? <option key={o} value={o}>{o}</option>
          : <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </span>
  );
}

function ApplicationForm({ role }: { role: string | null }) {
  const [f, setF] = useState<Form>(EMPTY);
  const [step, setStep] = useState<1 | 2>(1);
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const step1 = useRef<HTMLFieldSetElement>(null);
  const top = useRef<HTMLDivElement>(null);

  // Keep a draft in this browser so a reload (say, after switching apps on a
  // phone) doesn't lose the answers. Restored once after mount, so the server
  // render and the first client render match.
  const [hydrated, setHydrated] = useState(false);
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    const draft = loadDraft(EMPTY);
    if (draft) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from localStorage after hydration
      setF((prev) => ({ ...draft.form, role: role ?? draft.form.role ?? prev.role }));
      setStep(draft.step);
      setRestored(true);
    }
    setHydrated(true);
    // Only on mount: later role changes come from the "Apply" buttons below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (hydrated && state !== "sent") saveDraft(f, step, EMPTY);
  }, [f, step, hydrated, state]);

  function startOver() {
    clearDraft();
    setF({ ...EMPTY, role: f.role });
    setStep(1);
    setRestored(false);
    setError(null);
    setState("idle");
  }

  // "Apply for this role" buttons pick the role in the form.
  const [appliedRole, setAppliedRole] = useState<string | null>(null);
  if (role && role !== appliedRole) {
    setAppliedRole(role);
    setF((prev) => ({ ...prev, role }));
  }

  const set = <K extends keyof Form>(key: K) => (value: Form[K]) => setF((prev) => ({ ...prev, [key]: value }));
  const setAnswer = (key: QuestionKey) => (value: string) => setF((prev) => ({ ...prev, answers: { ...prev.answers, [key]: value } }));
  const toggleTool = (tool: string) => setF((prev) => ({ ...prev, aiTools: prev.aiTools.includes(tool) ? prev.aiTools.filter((t) => t !== tool) : [...prev.aiTools, tool] }));

  function next() {
    // Native validation for the first step's required fields and URL formats.
    const fields = step1.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select") ?? [];
    for (const el of fields) {
      if (!el.checkValidity()) {
        el.reportValidity();
        return;
      }
    }
    setStep(2);
    scrollToElement(top.current);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    if (!e.currentTarget.reportValidity()) return;
    setState("sending");
    setError(null);
    try {
      const res = await fetch("/api/careers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, website: trap }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "We couldn't send that. Please try again.");
      track("job_application", { form_name: "careers", role: f.role });
      clearDraft();
      setState("sent");
      scrollToElement(top.current);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't send that. Please try again.");
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div ref={top} className="cf-card" style={{ textAlign: "center", padding: "56px 28px" }}>
        <div style={{ width: 60, height: 60, borderRadius: "50%", background: "var(--basil)", display: "grid", placeItems: "center", margin: "0 auto 20px" }}>
          <svg viewBox="0 0 24 24" width={26} height={26} fill="none" stroke="#FBF3E4" strokeWidth={2.4} aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <h3 style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "1.7rem", letterSpacing: "-0.03em", color: "var(--text)", marginBottom: 10 }}>Application received.</h3>
        <p role="status" style={{ color: "var(--text-muted)", maxWidth: "44ch", margin: "0 auto", lineHeight: 1.65 }}>
          Thanks, {f.name.split(" ")[0] || "there"}. We&apos;ll read it properly and reply to {f.email} within 3–5 business days.
        </p>
      </div>
    );
  }

  return (
    <div ref={top} style={{ scrollMarginTop: 110 }}>
      <form className="cf-card" onSubmit={submit} noValidate={step === 1}>
        <ol className="cf-steps" aria-label="Application steps">
          {["About you", "Skills & availability"].map((label, i) => {
            const n = (i + 1) as 1 | 2;
            return (
              <li key={label} className={step === n ? "on" : step > n ? "done" : ""} aria-current={step === n ? "step" : undefined}>
                <span className="cf-step-num">{step > n ? "✓" : n}</span>
                {label}
              </li>
            );
          })}
        </ol>

        {restored && (
          <div className="cf-restored" role="status">
            <span>We kept your answers from last time on this device.</span>
            <button type="button" onClick={startOver}>Start over</button>
          </div>
        )}

        {/* Honeypot, hidden from people */}
        <input type="text" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />

        <fieldset ref={step1} hidden={step !== 1} className="cf-fieldset">
          <legend className="cf-legend">About you</legend>
          <div className="cf-grid">
            <Field label="Role" required>
              <Select value={f.role} onChange={set("role")} options={ROLE_OPTIONS} placeholder="Pick a role" required />
            </Field>
            <Field label="Full name" required>
              <input value={f.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" required maxLength={120} />
            </Field>
            <Field label="Email" required>
              <input type="email" value={f.email} onChange={(e) => set("email")(e.target.value)} autoComplete="email" required maxLength={200} />
            </Field>
            <Field label="Phone (WhatsApp preferred)" required>
              <input type="tel" value={f.phone} onChange={(e) => set("phone")(e.target.value)} autoComplete="tel" required pattern="\+?[\d\s\(\)\-]{7,20}" placeholder="+91 …" />
            </Field>
            <Field label="College or last place of study" required>
              <input value={f.education} onChange={(e) => set("education")(e.target.value)} required maxLength={200} />
            </Field>
            <Field label="Graduation year" hint="Still studying? Your expected year." required>
              <input inputMode="numeric" value={f.graduationYear} onChange={(e) => set("graduationYear")(e.target.value)} required pattern="(19[89]\d|20[0-4]\d)" maxLength={4} placeholder="2026" />
            </Field>
          </div>

          <div className="cf-legend" style={{ marginTop: 28 }}>Links</div>
          <div className="cf-grid">
            <Field label="GitHub profile" hint="We read your TypeScript and Next.js repos first." required>
              <input type="url" value={f.github} onChange={(e) => set("github")(e.target.value)} required placeholder="https://github.com/your-handle" />
            </Field>
            <Field label="LinkedIn profile" required>
              <input type="url" value={f.linkedin} onChange={(e) => set("linkedin")(e.target.value)} required placeholder="https://linkedin.com/in/your-handle" />
            </Field>
            <Field label="Resume link" hint="Google Drive, Notion or Dropbox, set so anyone with the link can view." required>
              <input type="url" value={f.resume} onChange={(e) => set("resume")(e.target.value)} required placeholder="https://…" />
            </Field>
            <Field label="Portfolio or website" hint="Optional, but we look.">
              <input type="url" value={f.portfolio} onChange={(e) => set("portfolio")(e.target.value)} placeholder="https://…" />
            </Field>
          </div>

          <div className="cf-actions">
            <button type="button" className="cf-submit" onClick={next}>Continue {ARROW}</button>
          </div>
        </fieldset>

        {step === 2 && (
          <fieldset className="cf-fieldset">
            <legend className="cf-legend">Skills</legend>
            <div className="cf-grid cf-grid-3">
              <Field label="Next.js (1–5)" required>
                <Select value={f.nextjs} onChange={set("nextjs")} options={PROFICIENCY} placeholder="Rate yourself" required />
              </Field>
              <Field label="FastAPI (1–5)" required>
                <Select value={f.fastapi} onChange={set("fastapi")} options={PROFICIENCY} placeholder="Rate yourself" required />
              </Field>
              <Field label="TypeScript" required>
                <Select value={f.typescript} onChange={set("typescript")} options={EXPERIENCE} placeholder="Pick a level" required />
              </Field>
            </div>
            <div style={{ marginTop: 18 }}>
              <span className="cf-label">AI tools you use</span>
              <div className="cf-chips">
                {AI_TOOLS.map((tool) => (
                  <label key={tool} className={`cf-chip ${f.aiTools.includes(tool) ? "on" : ""}`}>
                    <input type="checkbox" checked={f.aiTools.includes(tool)} onChange={() => toggleTool(tool)} />
                    {tool}
                  </label>
                ))}
              </div>
            </div>

            <div className="cf-legend" style={{ marginTop: 28 }}>A few questions</div>
            <div className="cf-stack">
              {QUESTIONS.map((q) => (
                <Field key={q.key} label={q.label} hint={q.hint} required={q.key !== "challenge"}>
                  <textarea rows={4} value={f.answers[q.key]} onChange={(e) => setAnswer(q.key)(e.target.value)} required={q.key !== "challenge"} maxLength={4000} />
                </Field>
              ))}
            </div>

            <div className="cf-legend" style={{ marginTop: 28 }}>Availability</div>
            <div className="cf-grid cf-grid-3">
              <Field label="Can you commit for 6 months?" required>
                <Select value={f.sixMonths} onChange={set("sixMonths")} options={["Yes", "No"]} placeholder="Choose" required />
              </Field>
              <Field label="How soon can you start?" required>
                <Select value={f.start} onChange={set("start")} options={AVAILABILITY} placeholder="Choose" required />
              </Field>
              <Field label="Hours per week" required>
                <Select value={f.hours} onChange={set("hours")} options={HOURS} placeholder="Choose" required />
              </Field>
            </div>

            {error && <p role="alert" className="cf-err">{error}</p>}

            <div className="cf-actions">
              <button type="button" className="cf-ghost" onClick={() => setStep(1)}>← Back</button>
              <button type="submit" className="cf-submit" disabled={state === "sending"}>
                {state === "sending" ? "Sending…" : <>Send application {ARROW}</>}
              </button>
            </div>
            <p className="cf-hint" style={{ marginTop: 14 }}>
              We use your details only to review this application. See our <a href="/privacy" style={{ color: "var(--text)", textDecoration: "underline" }}>privacy policy</a>.
            </p>
          </fieldset>
        )}
      </form>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────────── */

export default function CareersPage() {
  const [role, setRole] = useState<string | null>(null);
  const { ref: waysRef, on: waysOn } = useReveal();
  const { ref: stepsRef, on: stepsOn } = useReveal();

  function applyFor(id: string) {
    setRole(id);
    scrollToId("apply");
  }

  // The whole role card opens the application for that role, not just its
  // button: on phones people tap the title or text and expect something to
  // happen. Selecting text or tapping a real control does not count.
  function onRoleCardClick(e: MouseEvent<HTMLElement>, id: string) {
    if ((e.target as HTMLElement).closest("a, button, input, select, textarea, label")) return;
    if (window.getSelection()?.toString()) return;
    applyFor(id);
  }

  return (
    <div>
      {/* ── Hero ── */}
      <ThemeHeroSection background="var(--wine)" className="rounded-b-[48px] z-[2]">
        <div className="grid w-full gap-10 min-[900px]:grid-cols-[1.2fr_0.8fr] min-[900px]:items-end" style={{ position: "relative", zIndex: 1 }}>
          <div>
            <div className="hero-anim-2"><Eyebrow color="var(--butter)">Careers · we&apos;re hiring</Eyebrow></div>
            <h1 className="hero-anim-3" style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "clamp(2.3rem,5vw,4.1rem)", lineHeight: 1.03, letterSpacing: "-0.03em", color: "var(--cream)", maxWidth: "17ch", margin: "0 0 22px" }}>
              Build the systems small teams <span style={{ color: "var(--accent)" }}>run on</span>.
            </h1>
            <p className="hero-anim-4" style={{ color: "rgba(251,243,228,0.8)", fontSize: "clamp(0.95rem,1.4vw,1.1rem)", maxWidth: "50ch", marginBottom: 30, lineHeight: 1.7 }}>
              We&apos;re looking for developers who love building with Next.js, FastAPI and AI tools, and who want their work running in production, not in a drawer.
            </p>
            <div className="hero-anim-4 flex flex-wrap gap-3">
              <a href="#roles" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: BODY, fontWeight: 600, fontSize: "0.9rem", padding: "12px 20px", borderRadius: 100, background: "var(--accent)", color: "var(--on-accent)", textDecoration: "none" }}>
                See open roles {ARROW}
              </a>
              <a href="#apply" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: BODY, fontWeight: 600, fontSize: "0.9rem", padding: "12px 20px", borderRadius: 100, color: "var(--cream)", border: "1px solid rgba(251,243,228,0.35)", textDecoration: "none" }}>
                Apply now
              </a>
            </div>
          </div>
          <dl className="hero-anim-5 cr-ledger">
            {[
              ["Open roles", String(ROLES.length)],
              ["Reply time", "3–5 days"],
              ["Based in", "Mumbai"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </ThemeHeroSection>

      {/* ── Working here ── */}
      <section className="relative z-10 pt-[88px] pb-14 md:pt-[104px] md:pb-20" style={{ background: "var(--bg)", borderRadius: "48px 48px 0 0", marginTop: -48 }}>
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
          <div style={{ maxWidth: 620, marginBottom: 34 }}>
            <Eyebrow>Working here</Eyebrow>
            <h2 style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "clamp(1.9rem,4vw,3.4rem)", letterSpacing: "-0.04em", lineHeight: 1.02, color: "var(--text)" }}>Small team. Real systems.</h2>
          </div>
          <div ref={waysRef} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WAYS.map((w, i) => (
              <article
                key={w.idx}
                style={{
                  background: w.bg, color: w.fg, borderRadius: 26, padding: "24px 22px 26px", minHeight: 230,
                  opacity: waysOn ? 1 : 0, transform: waysOn ? "translateY(0)" : "translateY(14px)",
                  transition: `opacity .5s ${i * 0.08}s, transform .5s ${i * 0.08}s`,
                }}
              >
                <div style={{ fontFamily: MONO, fontSize: "0.72rem", letterSpacing: "1.5px", opacity: 0.7, marginBottom: 34 }}>{w.idx}</div>
                <h3 style={{ fontFamily: HEAD, fontWeight: 700, fontSize: "1.25rem", letterSpacing: "-0.02em", lineHeight: 1.15, marginBottom: 10 }}>{w.title}</h3>
                <p style={{ color: w.sub, fontSize: "0.92rem", lineHeight: 1.6 }}>{w.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Open roles ── */}
      <section id="roles" className="relative z-10 py-14 md:py-20" style={{ background: "var(--bg)", scrollMarginTop: 96 }}>
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
          <Eyebrow>Open roles</Eyebrow>
          <div className="grid gap-5">
            {ROLES.map((r) => (
              <article key={r.id} className="cr-role" onClick={(e) => onRoleCardClick(e, r.id)}>
                <div className="cr-role-head">
                  <div>
                    <h3 style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "clamp(1.5rem,3vw,2.2rem)", letterSpacing: "-0.03em", lineHeight: 1.05, color: "var(--text)", marginBottom: 10 }}>{r.title}</h3>
                    <p style={{ color: "var(--text-muted)", maxWidth: "60ch", lineHeight: 1.65 }}>{r.summary}</p>
                    {r.tip && (
                      <p className="cr-tip">
                        <span className="cr-tip-label">Tip</span>
                        {r.tip}
                      </p>
                    )}
                  </div>
                  <button type="button" className="cf-submit" onClick={() => applyFor(r.id)}>Apply for this role {ARROW}</button>
                </div>
                <ul className="cr-facts">
                  {r.facts.map((fact) => <li key={fact}>{fact}</li>)}
                </ul>
                <div className="grid gap-6 md:grid-cols-2" style={{ marginTop: 26 }}>
                  {([["You'll", r.youWill], ["We look for", r.weLookFor]] as const).map(([title, items]) => (
                    <div key={title}>
                      <div style={{ fontFamily: MONO, fontSize: "0.7rem", letterSpacing: "2px", textTransform: "uppercase", color: "var(--text-dim)", marginBottom: 12 }}>{title}</div>
                      <ul className="cr-list">
                        {items.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </article>
            ))}
            <div className="cr-open">
              <div>
                <h3 style={{ fontFamily: HEAD, fontWeight: 700, fontSize: "1.25rem", letterSpacing: "-0.02em", color: "var(--text)", marginBottom: 6 }}>Don&apos;t see your role?</h3>
                <p style={{ color: "var(--text-muted)", lineHeight: 1.6 }}>Send an open application and tell us what you&apos;d build here.</p>
              </div>
              <button type="button" className="cf-ghost" onClick={() => applyFor("open")}>Open application</button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Hiring process ── */}
      <section className="relative z-10 py-14 md:py-20" style={{ background: "var(--peri)", borderRadius: 48 }}>
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
          <Eyebrow color="var(--cream)">How hiring works</Eyebrow>
          <h2 style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "clamp(1.9rem,4vw,3.2rem)", letterSpacing: "-0.04em", lineHeight: 1.02, color: "var(--cream)", maxWidth: "18ch", marginBottom: 34 }}>Three steps, and you hear back either way.</h2>
          <div ref={stepsRef} className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div
                key={s.idx}
                style={{
                  background: "var(--cream)", borderRadius: 22, padding: "22px 22px 24px", border: "2px solid var(--wine)",
                  opacity: stepsOn ? 1 : 0, transform: stepsOn ? "translateY(0)" : "translateY(14px)",
                  transition: `opacity .5s ${i * 0.1}s, transform .5s ${i * 0.1}s`,
                }}
              >
                <div style={{ fontFamily: MONO, fontSize: "0.72rem", color: "var(--accent)", marginBottom: 18 }}>{s.idx}</div>
                <h3 style={{ fontFamily: HEAD, fontWeight: 700, fontSize: "1.2rem", color: "var(--text)", marginBottom: 8 }}>{s.title}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", lineHeight: 1.6 }}>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Apply ── */}
      <section id="apply" className="relative z-10 py-14 md:py-20 lg:py-24" style={{ background: "var(--bg)", scrollMarginTop: 96 }}>
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10 grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>Apply</Eyebrow>
            <h2 style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "clamp(1.9rem,4vw,3.2rem)", letterSpacing: "-0.04em", lineHeight: 1.02, color: "var(--text)", marginBottom: 16 }}>Build with us.</h2>
            <p style={{ color: "var(--text-muted)", lineHeight: 1.7, maxWidth: "40ch" }}>
              Two short steps. Your written answers tell us more than a resume does, so take your time with them.
            </p>
            <p style={{ color: "var(--text-dim)", lineHeight: 1.7, maxWidth: "40ch", marginTop: 14, fontSize: "0.9rem" }}>
              Questions first? Email <a href="mailto:contact@eigensu.in" style={{ color: "var(--text)", textDecoration: "underline" }}>contact@eigensu.in</a>.
            </p>
          </div>
          <ApplicationForm role={role} />
        </div>
      </section>

      <style>{`
        .cr-ledger{ display:grid; border:1px solid rgba(251,243,228,0.22); border-radius:22px; overflow:hidden; background:rgba(251,243,228,0.04); }
        .cr-ledger > div{ display:flex; justify-content:space-between; align-items:baseline; gap:16px; padding:18px 22px; border-bottom:1px solid rgba(251,243,228,0.14); }
        .cr-ledger > div:last-child{ border-bottom:0; }
        .cr-ledger dt{ font-family:${MONO}; font-size:.72rem; letter-spacing:1.5px; text-transform:uppercase; color:rgba(251,243,228,0.6); }
        .cr-ledger dd{ font-family:${HEAD}; font-weight:700; font-size:1.5rem; letter-spacing:-.02em; color:var(--cream); }

        .cr-role{ background:#fff; border:2px solid var(--wine); border-radius:26px; padding:clamp(22px,3.4vw,36px); box-shadow:14px 16px 0 var(--wine); }
        .cr-role{ cursor:pointer; transition:transform .2s, box-shadow .2s; }
        @media (hover:hover){ .cr-role:hover{ transform:translate(-2px,-2px); box-shadow:16px 18px 0 var(--wine); } }
        .cr-role:active{ transform:translate(2px,2px); }
        .cr-role-head{ display:flex; justify-content:space-between; align-items:flex-start; gap:20px; flex-wrap:wrap; }
        .cr-tip{ display:inline-flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:14px; padding:8px 14px 8px 8px; border-radius:100px; background:var(--butter); color:var(--wine); font-family:${BODY}; font-weight:600; font-size:.9rem; line-height:1.4; }
        .cr-tip-label{ font-family:${MONO}; font-size:.68rem; letter-spacing:1.5px; text-transform:uppercase; padding:4px 9px; border-radius:100px; background:var(--wine); color:var(--cream); }
        .cr-facts{ display:flex; flex-wrap:wrap; gap:8px; margin-top:20px; }
        .cr-facts li{ font-family:${MONO}; font-size:.74rem; padding:7px 12px; border-radius:100px; background:var(--bg-elev-3); color:var(--text); }
        .cr-list{ display:grid; gap:10px; }
        .cr-list li{ position:relative; padding-left:20px; color:var(--text-muted); line-height:1.55; font-size:.95rem; }
        .cr-list li::before{ content:""; position:absolute; left:0; top:.6em; width:8px; height:8px; border-radius:50%; background:var(--accent); }
        .cr-open{ display:flex; justify-content:space-between; align-items:center; gap:18px; flex-wrap:wrap; padding:22px 26px; border:1.5px dashed var(--border-strong); border-radius:22px; }

        .cf-card{ position:relative; background:#fff; border:2px solid var(--wine); border-radius:26px; padding:clamp(20px,3.4vw,34px); box-shadow:14px 16px 0 var(--wine); }
        .cf-steps{ display:flex; flex-wrap:wrap; gap:10px 22px; margin-bottom:26px; }
        .cf-steps li{ display:flex; align-items:center; gap:9px; font-family:${BODY}; font-weight:600; font-size:.86rem; color:var(--text-dim); }
        .cf-steps li.on{ color:var(--text); }
        .cf-step-num{ width:26px; height:26px; border-radius:50%; display:grid; place-items:center; font-size:.76rem; background:var(--bg-elev-3); color:var(--text-dim); }
        .cf-steps li.on .cf-step-num{ background:var(--wine); color:var(--cream); }
        .cf-steps li.done .cf-step-num{ background:var(--basil); color:var(--cream); }
        .cf-fieldset{ border:0; min-width:0; margin:0; padding:0; }
        .cf-fieldset[hidden]{ display:none; }
        .cf-legend{ display:block; font-family:${MONO}; font-size:.72rem; letter-spacing:2px; text-transform:uppercase; color:var(--text); margin-bottom:14px; padding:0; }
        .cf-grid{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
        .cf-grid-3{ grid-template-columns:repeat(auto-fit,minmax(190px,1fr)); }
        .cf-stack{ display:grid; gap:16px; }
        .cf-field{ display:flex; flex-direction:column; gap:7px; min-width:0; }
        .cf-label{ font-family:${BODY}; font-weight:600; font-size:.86rem; color:var(--text); }
        .cf-req{ color:var(--accent); }
        .cf-hint{ font-size:.78rem; color:var(--text-dim); line-height:1.45; }
        .cf-card input:not([type=checkbox]), .cf-card textarea, .cf-select select{
          width:100%; font-family:${BODY}; font-size:.94rem; color:var(--text); background:var(--bg);
          border:1.5px solid var(--border); border-radius:14px; padding:12px 14px; outline:none; transition:border-color .2s, box-shadow .2s;
        }
        .cf-card textarea{ resize:vertical; min-height:110px; line-height:1.55; }
        .cf-card input:not([type=checkbox]):focus, .cf-card textarea:focus, .cf-select select:focus{ border-color:var(--wine); box-shadow:0 0 0 3px rgba(92,124,240,0.25); }
        .cf-card input::placeholder, .cf-card textarea::placeholder{ color:var(--text-dim); opacity:.8; }
        .cf-select{ position:relative; display:block; }
        .cf-select select{ appearance:none; -webkit-appearance:none; padding-right:40px; cursor:pointer; }
        .cf-select select:invalid{ color:var(--text-dim); }
        .cf-select svg{ position:absolute; right:14px; top:50%; transform:translateY(-50%); pointer-events:none; color:var(--text-dim); }
        .cf-chips{ display:flex; flex-wrap:wrap; gap:8px; margin-top:9px; }
        .cf-chip{ position:relative; display:inline-flex; align-items:center; gap:8px; padding:9px 14px; border-radius:100px; border:1.5px solid var(--border); font-family:${BODY}; font-weight:600; font-size:.86rem; color:var(--text-muted); cursor:pointer; transition:border-color .2s, background .2s, color .2s; }
        .cf-chip input{ position:absolute; opacity:0; pointer-events:none; }
        .cf-chip.on{ background:var(--wine); border-color:var(--wine); color:var(--cream); }
        .cf-chip:focus-within{ outline:2px solid var(--peri); outline-offset:2px; }
        .cf-actions{ display:flex; flex-wrap:wrap; gap:12px; margin-top:26px; }
        .cf-submit{ display:inline-flex; align-items:center; gap:9px; padding:14px 22px; border-radius:100px; background:var(--ember); color:#fff; font-family:${BODY}; font-weight:700; font-size:.92rem; box-shadow:0 8px 24px -8px var(--ember); transition:transform .2s, opacity .2s; white-space:nowrap; }
        .cf-submit:hover:not(:disabled){ transform:translateY(-2px); }
        .cf-submit:disabled{ opacity:.5; cursor:not-allowed; box-shadow:none; }
        .cf-ghost{ display:inline-flex; align-items:center; padding:13px 20px; border-radius:100px; border:1.5px solid var(--border-strong); font-family:${BODY}; font-weight:600; font-size:.9rem; color:var(--text); background:transparent; }
        .cf-restored{ display:flex; align-items:center; justify-content:space-between; gap:10px 16px; flex-wrap:wrap; margin:-8px 0 22px; padding:10px 12px 10px 16px; border-radius:14px; background:rgba(15,77,46,0.09); border:1.5px solid rgba(15,77,46,0.28); color:var(--basil); font-family:${BODY}; font-weight:600; font-size:.86rem; line-height:1.45; }
        .cf-restored button{ font-family:${BODY}; font-weight:600; font-size:.82rem; color:var(--text); background:transparent; border:1.5px solid var(--border-strong); border-radius:100px; padding:6px 14px; cursor:pointer; }
        .cf-err{ margin-top:18px; padding:12px 14px; border-radius:12px; background:rgba(240,73,31,0.1); color:#B42A08; font-size:.9rem; }
        @media (max-width:760px){
          .cf-grid, .cf-grid-3{ grid-template-columns:1fr; }
          .cf-card, .cr-role{ box-shadow:8px 10px 0 var(--wine); }
        }
      `}</style>
    </div>
  );
}
