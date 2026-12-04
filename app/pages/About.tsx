"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ProductKey } from "../components/Brand";
import { ThemeHeroSection } from "../components/ThemeHero";
import { CUSTOM_KEY, EIGENSU_KEY, PRODUCTS } from "../lib/products";

const MONO = "var(--font-mono), 'Space Mono', ui-monospace, monospace";
const HEAD = "var(--font-head), 'Bricolage Grotesque', sans-serif";

/* ─────────────────────────────────────────────────────────────────────────
   CONTENT
   Everything the page says lives here. Anything marked `tbc: true` is a
   placeholder and shows a dashed "To confirm" tag on the page until the
   real content replaces it. Search this file for `tbc: true` before launch.
   ───────────────────────────────────────────────────────────────────────── */

/** Studio facts in the hero card. */
const FACTS: { label: string; value: string; tbc?: boolean }[] = [
  { label: "Founded", value: "Mid 2025" },
  { label: "Projects", value: "30+" },
  { label: "Clients", value: "30+" },
  { label: "Retention", value: "100%" },
];

/** Where our clients are. */
const PLACES = ["Mumbai", "Bangalore", "Surat", "Jabalpur", "United States"];

/** The two kinds of work we do. */
const WORK = [
  {
    eyebrow: "For clients",
    title: "We build and look after your systems.",
    body: "Websites, stores, custom software and internal tools, built around how your team actually works. After launch we stay on and keep them running.",
    href: "/services",
    cta: "See services",
    bg: "var(--cream)",
    fg: "var(--wine)",
    sub: "var(--text-muted)",
  },
  {
    eyebrow: "Our own products",
    title: "We ship software of our own.",
    body: "The tools we kept rebuilding for clients became products: DishPatch for restaurants, Inventory for stock, and Recruiter for hiring teams.",
    href: "/products",
    cta: "See products",
    bg: "var(--peri)",
    fg: "var(--wine)",
    sub: "rgba(59,10,34,0.8)",
  },
];

/** A short history. The meeting brief asked for it to stay brief. */
const HISTORY: { year: string; title: string; body: string; tbc?: boolean }[] = [
  { year: "2025", title: "Started with SM Inventory", body: "Eigensu began in mid 2025. SM Inventory was one of our first projects, and most of what we do today grew from it." },
  { year: "Then", title: "Clients across India", body: "Word of mouth took us from Mumbai to clients in Bangalore, Surat and Jabalpur, and then to our first clients in the US." },
  { year: "2026", title: "Our own products", body: "DishPatch, Inventory and Recruiter join the client work as products of our own." },
  { year: "Today", title: "30+ projects, 30+ clients", body: "And every client we've worked with is still with us." },
];

const TEAM_KEYS = [
  { face: "#FFC53D", glyph: "h", ink: "#3B0A22" },
  { face: "#5C7CF0", glyph: "e", ink: "#3B0A22" },
  { face: "#5A1435", glyph: "l", ink: "#FBF3E4" },
  { face: "#0F4D2E", glyph: "l", ink: "#FBF3E4" },
  { face: "#F0491F", glyph: "o", ink: "#FBF3E4", light: "#FFC53D" },
];

const PRINCIPLES = [
  { idx: "01", title: "Operators first", body: "We start from the workflow: the handoffs, the exceptions, the 4 pm scramble. Code comes after.", bg: "var(--butter)", fg: "var(--wine)", sub: "rgba(59,10,34,0.78)" },
  { idx: "02", title: "Outcomes, not output", body: "We count hours saved and errors removed, not lines shipped or features listed.", bg: "var(--basil)", fg: "var(--cream)", sub: "rgba(251,243,228,0.82)" },
  { idx: "03", title: "Yours on handover", body: "What we build runs without us: documented, monitored, and genuinely yours.", bg: "var(--peri)", fg: "var(--wine)", sub: "rgba(59,10,34,0.8)" },
  { idx: "04", title: "Boring in production", body: "The best operational software is invisible. We pick reliability over novelty, every time.", bg: "var(--ember)", fg: "var(--cream)", sub: "rgba(251,243,228,0.88)" },
];

const FIT_YES = [
  "Your team loses hours every week to spreadsheets, copy-paste and chasing updates.",
  "You'd rather talk to the engineer building it than to an account manager.",
  "You want weekly working demos and a system that's yours on handover.",
  "You want your website, store and internal tools looked after by one team.",
];

const FIT_NO = [
  "You need a large bench of contractors to staff your own project.",
  "You want the cheapest possible template site and nothing after launch.",
  "You need it live before you know which problem it's meant to solve.",
];

/* ── Helpers ─────────────────────────────────────────────────────────────── */

function useReveal(threshold = 0.1) {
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

function Eyebrow({ children, color = "var(--accent)" }: { children: ReactNode; color?: string }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 9, fontFamily: MONO, fontSize: "0.72rem", letterSpacing: "2px", textTransform: "uppercase", color, marginBottom: 18 }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: color, flexShrink: 0 }} />
      {children}
    </div>
  );
}

/** Dashed tag that marks placeholder content until the real copy lands. */
function Tbc({ on = false }: { on?: boolean }) {
  if (!on) return null;
  return <span className="ab-tbc" title="Placeholder: replace before launch">To confirm</span>;
}

const ARROW = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 15, height: 15 }} aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/** Timeline whose rail fills as it scrolls through the viewport. */
function History() {
  const wrap = useRef<HTMLOListElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.7 - r.top) / r.height));
      if (fill.current) fill.current.style.transform = `scaleY(${p})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);
  return (
    <ol ref={wrap} className="ab-tl">
      <span className="ab-rail" aria-hidden="true"><span ref={fill} /></span>
      {HISTORY.map((h) => (
        <li key={h.year + h.title} className="ab-step">
          <span className="ab-node" aria-hidden="true" />
          <div className="ab-year">{h.year}</div>
          <div>
            <h3 className="ab-step-title">{h.title} <Tbc on={h.tbc} /></h3>
            <p className="ab-step-body">{h.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ── Page ────────────────────────────────────────────────────────────────── */

export default function AboutPage() {
  const { ref: workRef, on: workOn } = useReveal(0.1);
  const { ref: teamRef, on: teamOn } = useReveal(0.08);
  const { ref: prinRef, on: prinOn } = useReveal(0.08);
  const { ref: fitRef, on: fitOn } = useReveal(0.1);

  return (
    <div>
      <style>{STYLES}</style>

      {/* ── Hero ── */}
      <ThemeHeroSection background="var(--wine)" className="rounded-b-[48px] z-[2]">
        <div className="grid w-full gap-10 min-[900px]:grid-cols-[1.25fr_0.75fr] min-[900px]:items-end">
          <div>
            <div className="hero-anim-2"><Eyebrow color="var(--butter)">About Eigensu</Eyebrow></div>
            <h1 className="hero-anim-3" style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "clamp(2.4rem,5.6vw,4.6rem)", lineHeight: 1.02, letterSpacing: "-0.035em", color: "var(--cream)", maxWidth: "15ch", margin: "0 0 22px" }}>
              We build the <span style={{ color: "var(--accent)" }}>boring parts</span> that run a business.
            </h1>
            <p className="hero-anim-4" style={{ color: "rgba(251,243,228,0.8)", fontSize: "clamp(0.98rem,1.4vw,1.12rem)", maxWidth: "50ch", lineHeight: 1.7, marginBottom: 30 }}>
              Eigensu is a software studio from Mumbai, working with clients across India and the US. We build websites, custom software and our own products for businesses that would rather run their operation than fight their tools.
            </p>
            <div className="hero-anim-5" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href="/contact#demo" className="ab-btn ab-btn-solid">Book a demo {ARROW}</Link>
              <Link href="/projects" className="ab-btn ab-btn-ghost">See our work</Link>
            </div>
          </div>

          {/* Studio card */}
          <aside className="hero-anim-5 ab-card" aria-label="Studio facts">
            <div className="ab-card-head">
              <ProductKey spec={EIGENSU_KEY} size={52} />
              <div>
                <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "1.25rem", letterSpacing: "-0.03em", color: "var(--wine)" }}>Eigensu</div>
                <div style={{ fontFamily: MONO, fontSize: "0.68rem", letterSpacing: "1.5px", textTransform: "uppercase", color: "var(--text-dim)" }}>Boring in production</div>
              </div>
            </div>
            <dl className="ab-facts">
              {FACTS.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value} <Tbc on={f.tbc} /></dd>
                </div>
              ))}
            </dl>
            <div className="ab-places">
              <span className="ab-mini">Clients in</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {PLACES.map((p) => <span key={p} className="ab-chip">{p}</span>)}
              </div>
            </div>
            <div className="ab-keys">
              <span className="ab-mini">Our products</span>
              <div style={{ display: "flex", gap: 8 }}>
                {PRODUCTS.map((p) => <ProductKey key={p.slug} spec={p.key} size={40} title={p.name} />)}
                <ProductKey spec={CUSTOM_KEY} size={40} title="Custom work" />
              </div>
            </div>
          </aside>
        </div>
      </ThemeHeroSection>

      {/* ── What we do ── */}
      <section className="relative z-[1] pt-[96px] pb-14 md:pt-[120px] md:pb-20" style={{ background: "var(--bg)", marginTop: -48 }}>
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
          <div style={{ maxWidth: 720, marginBottom: 36 }}>
            <Eyebrow>What we do</Eyebrow>
            <h2 className="ab-h2">Operators first, engineers second.</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "clamp(0.98rem,1.3vw,1.08rem)", lineHeight: 1.7, marginTop: 16, maxWidth: "58ch" }}>
              Most software fails operations because it&apos;s built by people who&apos;ve never run one. We start from the workflow, then write the code. That shows up in two kinds of work.
            </p>
          </div>
          <div ref={workRef} className="grid gap-5 md:grid-cols-2">
            {WORK.map((w, i) => (
              <article key={w.eyebrow} className="ab-reveal" data-on={workOn} style={{ background: w.bg, color: w.fg, border: i === 0 ? "2px solid var(--wine)" : "none", borderRadius: 28, padding: "clamp(26px,3.5vw,40px)", transitionDelay: `${i * 0.1}s`, display: "flex", flexDirection: "column" }}>
                <Eyebrow color={w.fg}>{w.eyebrow}</Eyebrow>
                <h3 style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "clamp(1.5rem,2.6vw,2.1rem)", letterSpacing: "-0.035em", lineHeight: 1.05, marginBottom: 14 }}>{w.title}</h3>
                <p style={{ color: w.sub, lineHeight: 1.65, marginBottom: 24, maxWidth: "46ch" }}>{w.body}</p>
                <Link href={w.href} className="ab-link" style={{ marginTop: "auto", color: w.fg }}>{w.cta} {ARROW}</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Team ── */}
      <section className="relative z-[1] py-14 md:py-20" style={{ background: "var(--bg)" }}>
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
          <div ref={teamRef} className="ab-reveal ab-team" data-on={teamOn}>
            <div>
              <Eyebrow>The team</Eyebrow>
              <h2 className="ab-h2">A small team that does the work itself.</h2>
              <p style={{ color: "var(--text-muted)", lineHeight: 1.7, marginTop: 16, maxWidth: "52ch" }}>
                Engineers and designers who scope it, build it and answer when you write. No account managers in between, and no hand-off to someone you&apos;ve never met.
              </p>
            </div>
            <div className="ab-founders">
              <div style={{ display: "flex", gap: 8, marginBottom: 22 }} aria-hidden="true">
                {TEAM_KEYS.map((k, i) => <ProductKey key={i} spec={k} size={44} tone="dark" />)}
              </div>
              <h3 style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "clamp(1.4rem,2.4vw,1.9rem)", letterSpacing: "-0.035em", lineHeight: 1.08, color: "var(--cream)", marginBottom: 10 }}>
                Want to know more about the founders?
              </h3>
              <p style={{ color: "rgba(251,243,228,0.8)", lineHeight: 1.65, marginBottom: 24 }}>
                Write to us and we&apos;ll tell you who we are, how we started and how we work.
              </p>
              <Link href="/contact#request" className="ab-btn ab-btn-solid" style={{ alignSelf: "flex-start" }}>Contact us {ARROW}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── History ── */}
      <section className="relative z-[1] py-14 md:py-20" style={{ background: "var(--bg)", borderTop: "1px solid var(--border)" }}>
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
          <div style={{ maxWidth: 620, marginBottom: "clamp(32px,5vw,56px)" }}>
            <Eyebrow>Trajectory</Eyebrow>
            <h2 className="ab-h2">A short history.</h2>
          </div>
          <History />
        </div>
      </section>

      {/* ── Principles ── */}
      <section className="relative z-[1] py-14 md:py-20" style={{ background: "var(--bg)", borderTop: "1px solid var(--border)" }}>
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
          <div style={{ maxWidth: 620, marginBottom: 34 }}>
            <Eyebrow>Principles</Eyebrow>
            <h2 className="ab-h2">How we work.</h2>
          </div>
          <div ref={prinRef} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((p, i) => (
              <article key={p.idx} className="ab-reveal" data-on={prinOn} style={{ background: p.bg, color: p.fg, borderRadius: 26, padding: "26px 24px 30px", minHeight: 240, display: "flex", flexDirection: "column", transitionDelay: `${i * 0.08}s` }}>
                <span style={{ fontFamily: MONO, fontSize: "0.72rem", letterSpacing: "1px", opacity: 0.8 }}>{p.idx}</span>
                <h3 style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "1.45rem", letterSpacing: "-0.035em", lineHeight: 1.05, margin: "auto 0 12px", paddingTop: 36 }}>{p.title}</h3>
                <p style={{ color: p.sub, fontSize: "0.92rem", lineHeight: 1.6 }}>{p.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Right fit ── */}
      <section className="relative z-[2] py-16 md:py-24" style={{ background: "var(--wine)", borderRadius: 48 }}>
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
          <div style={{ maxWidth: 620, marginBottom: 40 }}>
            <Eyebrow color="var(--butter)">Before you reach out</Eyebrow>
            <h2 className="ab-h2" style={{ color: "var(--cream)" }}>Are we the right fit?</h2>
          </div>
          <div ref={fitRef} className="grid gap-5 md:grid-cols-2">
            {[
              { title: "We're a good fit if…", items: FIT_YES, bg: "var(--cream)", fg: "var(--wine)", mark: "✓", markBg: "var(--basil)" },
              { title: "We're probably not, if…", items: FIT_NO, bg: "rgba(251,243,228,0.07)", fg: "var(--cream)", mark: "✕", markBg: "var(--ember)" },
            ].map((col, i) => (
              <div key={col.title} className="ab-reveal" data-on={fitOn} style={{ background: col.bg, borderRadius: 26, padding: "28px 26px", border: i ? "1px solid rgba(251,243,228,0.16)" : "none", transitionDelay: `${i * 0.12}s` }}>
                <h3 style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "1.5rem", letterSpacing: "-0.03em", color: col.fg, marginBottom: 18 }}>{col.title}</h3>
                <ul style={{ display: "grid", gap: 14 }}>
                  {col.items.map((t) => (
                    <li key={t} style={{ display: "flex", gap: 12, alignItems: "flex-start", color: col.fg, fontSize: "0.95rem", lineHeight: 1.55 }}>
                      <span aria-hidden="true" style={{ flex: "0 0 22px", height: 22, borderRadius: 7, background: col.markBg, color: "var(--cream)", display: "grid", placeItems: "center", fontSize: "0.72rem", fontWeight: 700, marginTop: 1 }}>{col.mark}</span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 20, marginTop: 44, paddingTop: 32, borderTop: "1px solid rgba(251,243,228,0.16)" }}>
            <p style={{ fontFamily: HEAD, fontWeight: 700, fontSize: "clamp(1.25rem,2.2vw,1.7rem)", letterSpacing: "-0.025em", color: "var(--cream)", maxWidth: "30ch" }}>
              Sounds like us? A 30-minute call is usually enough to tell.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href="/contact#demo" className="ab-btn ab-btn-solid">Book a demo {ARROW}</Link>
              <Link href="/careers" className="ab-btn ab-btn-ghost">Join the team</Link>
            </div>
          </div>
        </div>
      </section>

      <div style={{ height: "clamp(40px,6vw,72px)" }} />
    </div>
  );
}

const STYLES = `
.ab-h2 { font-family: ${HEAD}; font-weight: 800; font-size: clamp(1.9rem,4vw,3.2rem); letter-spacing: -0.04em; line-height: 1.02; color: var(--text); }
.ab-btn { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; font-size: .92rem; padding: 12px 20px; border-radius: 100px; text-decoration: none; transition: transform .2s var(--ease), background .2s; }
.ab-btn:hover { transform: translateY(-2px); }
.ab-btn-solid { background: var(--accent); color: var(--on-accent); }
.ab-btn-ghost { color: var(--cream); border: 1px solid rgba(251,243,228,0.34); }
.ab-btn-ghost:hover { background: rgba(251,243,228,0.08); }
.ab-link { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; text-decoration: none; border-bottom: 2px solid currentColor; padding-bottom: 2px; align-self: flex-start; }
.ab-link svg { transition: transform .2s; } .ab-link:hover svg { transform: translateX(3px); }

.ab-card { background: var(--cream); border-radius: 28px; padding: 22px; color: var(--wine); box-shadow: 0 24px 60px -24px rgba(26,7,16,0.55); }
.ab-card-head { display: flex; align-items: center; gap: 14px; padding-bottom: 16px; border-bottom: 1px dashed var(--border-strong); }
.ab-facts { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 18px; padding: 18px 0; border-bottom: 1px dashed var(--border-strong); }
.ab-facts dt { font-family: ${MONO}; font-size: .64rem; letter-spacing: 1.5px; text-transform: uppercase; color: var(--text-dim); margin-bottom: 4px; }
.ab-facts dd { font-family: ${HEAD}; font-weight: 700; font-size: 1.05rem; letter-spacing: -0.02em; line-height: 1.25; }
.ab-mini { font-family: ${MONO}; font-size: .64rem; letter-spacing: 1.5px; text-transform: uppercase; color: var(--text-dim); }
.ab-places { display: grid; gap: 10px; padding: 16px 0; border-bottom: 1px dashed var(--border-strong); }
.ab-chip { font-size: .78rem; font-weight: 600; padding: 5px 10px; border-radius: 100px; background: var(--bg-elev-3); color: var(--wine); }
.ab-team { display: grid; gap: 28px; align-items: center; }
@media (min-width: 900px) { .ab-team { grid-template-columns: 1.1fr 0.9fr; gap: 56px; } }
.ab-founders { background: var(--wine); border-radius: 28px; padding: clamp(26px,3.5vw,40px); display: flex; flex-direction: column; }
.ab-keys { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 16px; flex-wrap: wrap; }

.ab-tbc { display: inline-block; vertical-align: middle; font-family: ${MONO}; font-size: .58rem; font-weight: 400; letter-spacing: 1px; text-transform: uppercase; line-height: 1; color: var(--ember); border: 1px dashed var(--ember); border-radius: 6px; padding: 4px 6px; white-space: nowrap; }

.ab-reveal { opacity: 0; transform: translateY(18px); transition: opacity .6s var(--ease), transform .6s var(--ease); }
.ab-reveal[data-on="true"] { opacity: 1; transform: none; }


.ab-tl { position: relative; list-style: none; padding-left: 40px; margin: 0; }
.ab-rail { position: absolute; left: 6px; top: 8px; bottom: 8px; width: 2px; background: var(--line); }
.ab-rail > span { display: block; width: 100%; height: 100%; background: var(--ember); transform-origin: 50% 0; transform: scaleY(0); }
.ab-step { position: relative; display: grid; gap: 4px 40px; padding-bottom: clamp(32px,5vw,56px); }
.ab-step:last-child { padding-bottom: 0; }
.ab-node { position: absolute; left: -40px; top: .7em; width: 14px; height: 14px; border-radius: 50%; background: var(--bg); border: 2px solid var(--ember); }
.ab-year { font-family: ${HEAD}; font-weight: 800; font-size: clamp(2.6rem,7vw,5.2rem); letter-spacing: -0.06em; line-height: .9; color: var(--wine); }
.ab-step-title { font-family: ${HEAD}; font-weight: 700; font-size: clamp(1.25rem,2.2vw,1.8rem); letter-spacing: -0.03em; color: var(--wine); margin-bottom: 8px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.ab-step-body { color: var(--text-muted); line-height: 1.65; max-width: 46ch; }
@media (min-width: 900px) {
  .ab-tl { padding-left: 56px; }
  .ab-node { left: -56px; top: 1.6rem; }
  .ab-step { grid-template-columns: 240px 1fr; align-items: start; }
  .ab-step-title { margin-top: 1.1rem; }
}
@media (prefers-reduced-motion: reduce) {
  .ab-reveal { opacity: 1; transform: none; transition: none; }
  .ab-rail > span { transform: none !important; }
}
`;
