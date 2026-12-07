"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useModal } from "../components/PageShell";
import { ProductKey } from "../components/Brand";
import { PRODUCTS } from "../lib/products";

/**
 * /recruiter: bespoke product page ("the line"), adapted from design-previews/Recruiter landing page v2.html.
 * Facts come from the Recruitr code brief (Dec 2026). Anything not confirmed live
 * (referral payout amounts, pricing, customer names) is deliberately left out.
 * Names and numbers in the mockups are illustrative.
 *
 * Background order, same as Dishigen: wine → cream → butter → cream → blue → orange.
 */

const KEY = PRODUCTS.find((p) => p.slug === "recruiter")!.key;

/* ── helpers ─────────────────────────────────────────────────────────────── */

function useReveal(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); obs.disconnect(); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, on };
}

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const { ref, on } = useReveal();
  return <div ref={ref} className={`rc-reveal ${on ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}s` }}>{children}</div>;
}

function Eyebrow({ children, color = "var(--ember)" }: { children: ReactNode; color?: string }) {
  return <div className="rc-eyebrow" style={{ color }}><span style={{ background: color }} />{children}</div>;
}

function usePrefersReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => { setR(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  return r;
}

/* ── data ────────────────────────────────────────────────────────────────── */

type Actor = "System" | "Telecaller" | "Recruiter" | "Client";
const ACTOR_COLOR: Record<Actor, string> = { System: "#F0491F", Telecaller: "#FFC53D", Recruiter: "#5C7CF0", Client: "#8CE0B0" };

const JOURNEY: { short: string; actor: Actor; title: string; body: string; detail: string[] }[] = [
  { short: "Lead lands", actor: "System", title: "A lead lands", body: "A lead arrives from a Meta lead-ads sheet, a Naukri export, uploaded resumes, your public form or by hand, then goes to the next telecaller in line.", detail: ["Duplicates caught", "Round-robin to telecallers"] },
  { short: "Telecaller calls", actor: "Telecaller", title: "The telecaller calls", body: "Every attempt and note is logged. Five unanswered calls closes the lead as not reachable. Good leads are forwarded; poor ones are rejected with a reason.", detail: ["5 unanswered = closed", "CV-upload link by WhatsApp"] },
  { short: "Recruiter reviews", actor: "Recruiter", title: "A recruiter reviews", body: "A manager assigns the lead to a team and the next recruiter gets it. Accept it and it becomes a real candidate; reject it and the reason is recorded.", detail: ["Team, then recruiter", "Accept or reject"] },
  { short: "Matched to opening", actor: "Recruiter", title: "Matched to an opening", body: "Map the candidate to a position and a match score is saved from skills, experience, train line and education. Then send them to the client.", detail: ["Match score saved", "Train line and area on the role"] },
  { short: "Client decides", actor: "Client", title: "The client decides", body: "Clients log in to a portal that shows only their own company and move candidates to interview, selected or rejected themselves.", detail: ["Locked to their company", "Nudge after 2 days"] },
  { short: "Offer & joining", actor: "Client", title: "Offer letter and joining date", body: "The offer letter goes up as a PDF and only then can a joining date be set, so the paperwork is never skipped.", detail: ["Offer letter first", "Joining date in the portal"] },
  { short: "Joined", actor: "System", title: "Joined, automatically", body: "On the joining date the card moves itself to Joined. Dashboard, leaderboard and the referee ledger update without anyone touching a thing.", detail: ["Auto-move on the day", "Points on the leaderboard"] },
];

const SOURCES = ["Meta lead ads", "Naukri export", "Uploaded resumes", "Public form", "Added by hand", "Bartender", "Barista", "Captain", "Steward", "Sous chef", "Commi 1", "Head baker"];

const ROLES: { who: string; gate: number; line: string; sees: string[]; bg: string; dark?: boolean }[] = [
  { who: "Telecaller", gate: 1, line: "Just the queue.", sees: ["Leads waiting for a call", "Attempts and notes", "Forward or reject, with a reason"], bg: "#5A1435", dark: true },
  { who: "Recruiter", gate: 2, line: "Your own desk.", sees: ["Positions, candidates, pipeline board", "Your dashboard and points", "Leads you accept or reject"], bg: "#5C7CF0" },
  { who: "Client", gate: 3, line: "Their company only.", sees: ["Their openings and candidates", "Approve, interview, select, reject", "Offer letter and joining date"], bg: "#8CE0B0" },
  { who: "Manager", gate: 4, line: "The whole agency.", sees: ["Brand-wide reports and activity log", "Clients, teams, telecallers", "Approve new positions"], bg: "#FBF3E4" },
  { who: "Referee", gate: 5, line: "Refer and track.", sees: ["A form to refer candidates", "Where each referral stands", "What is owed to them"], bg: "#F0491F", dark: true },
];

const BOARD = [
  { l: "Open positions", n: "18", s: "On time", k: "ok" },
  { l: "In pipeline", n: "61", s: "On time", k: "ok" },
  { l: "Offers accepted", n: "09", s: "Boarding", k: "wait" },
  { l: "Waiting on client", n: "04", s: "Delayed", k: "late" },
  { l: "Stalled 7+ days", n: "02", s: "Delayed", k: "late" },
  { l: "Joined this month", n: "14", s: "Arrived", k: "ok" },
];

const FAQ = [
  { q: "Who is Recruiter for?", a: "Agencies that place hospitality and F&B staff for restaurant, cafe and hotel groups." },
  { q: "Does it use AI?", a: "No. Resume parsing and match scores follow clear rules, so you can see why a candidate scored the way they did." },
  { q: "Where do leads come from?", a: "Meta lead ads through a Google Sheet, Naukri exports, uploaded resumes, your public application form, or added by hand." },
  { q: "Can our clients log in?", a: "Yes. Each client user sees only their own company." },
  { q: "Does it pay our referrers?", a: "It keeps the ledger and emails the referee. It does not move money." },
  { q: "Can we use our own stages?", a: "The pipeline uses one fixed set of stages: sourced, sent to client, interview, selected and joined, plus rejected, dropped and on hold. We can shape the product around your process if you need something different." },
  { q: "How do I see it working?", a: "Book a demo and we will walk through the line with your kind of roles." },
];

/* ── hero ticket ─────────────────────────────────────────────────────────── */

function Ticket({ cur }: { cur: number }) {
  return (
    <div className="rc-ticket" aria-label="Illustration of a candidate's journey as a train ticket">
      <div className="rc-t-main">
        <div className="rc-t-top"><span>Placement ticket</span><span>No. 0412</span></div>
        <div className="rc-t-name">Arjun K.</div>
        <div className="rc-t-sub">Barista → Harbor Cafe, Colaba · Western line</div>
        <div className="rc-stops">
          {JOURNEY.map((s, k) => (
            <div key={s.short} className={`rc-stop ${k <= cur ? "on" : ""} ${k === cur ? "now" : ""}`} style={{ "--c": ACTOR_COLOR[s.actor] } as CSSProperties}>
              <i /><span>{s.short}</span><em>{s.actor}</em>
            </div>
          ))}
        </div>
      </div>
      <div className="rc-t-stub">
        <small>Platform</small>
        <div className="rc-gate">{cur + 1}</div>
        <div style={{ width: "100%" }}><div className="rc-barcode" /><small style={{ display: "block", marginTop: 8 }}>Admit one candidate</small></div>
      </div>
    </div>
  );
}

/* ── the line ────────────────────────────────────────────────────────────── */

function Line({ cur, go, hold }: { cur: number; go: (i: number) => void; hold: (h: boolean) => void }) {
  const last = JOURNEY.length - 1;
  const pct = (i: number) => (i / last) * 100;
  const j = JOURNEY[cur];
  const c = ACTOR_COLOR[j.actor];

  return (
    <div className="rc-map" onMouseEnter={() => hold(true)} onMouseLeave={() => hold(false)}>
      <div className="rc-track-scroll">
        <div className="rc-track">
          <div className="rc-rail" />
          <div className="rc-rail-fill" style={{ width: `${pct(cur)}%` }} />
          <div className="rc-train" style={{ left: `${pct(cur)}%` }} aria-hidden="true">r</div>
          {JOURNEY.map((s, i) => (
            <div key={s.short} className={`rc-st ${i < cur ? "done" : ""} ${i === cur ? "cur" : ""}`} style={{ left: `${pct(i)}%`, "--c": ACTOR_COLOR[s.actor] } as CSSProperties}>
              <small>0{i + 1}</small>
              <button type="button" aria-label={`Stop ${i + 1}: ${s.short}`} onClick={() => { hold(true); go(i); }} />
              <span>{s.short}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rc-detail" aria-live="polite" style={{ "--c": c } as CSSProperties}>
        <div>
          <div className="rc-d-num">0{cur + 1}</div>
          <span className="rc-chip" style={{ background: c }}>{j.actor}</span>
        </div>
        <div>
          <h3>{j.title}</h3>
          <p>{j.body}</p>
        </div>
        <ul>{j.detail.map((d) => <li key={d}>{d}</li>)}</ul>
      </div>

      <div className="rc-map-foot">
        <div className="rc-legend">
          {(Object.keys(ACTOR_COLOR) as Actor[]).map((a) => <span key={a}><i style={{ background: ACTOR_COLOR[a] }} />{a}</span>)}
        </div>
        <div className="rc-pn">
          <button type="button" aria-label="Previous stop" onClick={() => { hold(true); go(cur - 1); }}>←</button>
          <button type="button" aria-label="Next stop" onClick={() => { hold(true); go(cur + 1); }}>→</button>
        </div>
      </div>
    </div>
  );
}

/* ── departure board ─────────────────────────────────────────────────────── */

function Flip({ value }: { value: string }) {
  const reduced = usePrefersReducedMotion();
  const { ref, on } = useReveal(0.4);
  const [txt, setTxt] = useState<string[]>(() => value.split("").map(() => "0"));

  useEffect(() => {
    if (!on) return;
    if (reduced) { setTxt(value.split("")); return; }
    const timers: number[] = [];
    value.split("").forEach((ch, i) => {
      let n = 0;
      const id = window.setInterval(() => {
        n++;
        if (n > 8 + i * 5) { window.clearInterval(id); setTxt((t) => t.map((x, k) => (k === i ? ch : x))); return; }
        setTxt((t) => t.map((x, k) => (k === i ? String(Math.floor(Math.random() * 10)) : x)));
      }, 60);
      timers.push(id);
    });
    return () => timers.forEach((t) => window.clearInterval(t));
  }, [on, reduced, value]);

  return <div ref={ref} className="rc-v">{txt.map((c, i) => <span key={i} className="rc-flip">{c}</span>)}</div>;
}

/* ── page ────────────────────────────────────────────────────────────────── */

export default function RecruiterPage() {
  const { openModal } = useModal();
  const reduced = usePrefersReducedMotion();
  const [cur, setCur] = useState(0);
  const [held, setHeld] = useState(false);
  const go = (i: number) => setCur(((i % JOURNEY.length) + JOURNEY.length) % JOURNEY.length);

  useEffect(() => {
    if (reduced || held) return;
    const id = window.setInterval(() => setCur((n) => (n + 1) % JOURNEY.length), 3600);
    return () => window.clearInterval(id);
  }, [reduced, held]);

  return (
    <div className="rc" style={{ background: "var(--bg)" }}>
      <style>{STYLES}</style>

      {/* 1 · Hero — wine */}
      <section className="rc-hero">
        <div className="rc-glow" aria-hidden="true"><i className="a" /><i className="b" /></div>
        <div className="rc-hero-grid">
          <div className="rc-hero-copy">
            <div className="rc-logo">
              <ProductKey spec={KEY} size={58} tone="dark" title="Recruiter logo" />
              <div>
                <div className="rc-wordmark">recruiter</div>
                <div className="rc-sub">by eigensu · for hospitality hiring teams</div>
              </div>
            </div>
            <h1>Put every placement on the <span>right line</span>.</h1>
            <p>From the first ad click to the joining date, one route and every stop tracked. Telecallers, recruiters and clients all ride the same line.</p>
            <div className="rc-btns">
              <button type="button" className="rc-btn rc-btn-primary" onClick={openModal}>Book a Demo</button>
              <a href="#rc-line" className="rc-btn rc-btn-ghost">Ride the line ↓</a>
            </div>
            <div className="rc-proof">
              <span>Clients get their own portal</span>
              <span>Rule-based, no AI black box</span>
              <span>Built for F&amp;B agencies</span>
            </div>
          </div>
          <Ticket cur={cur} />
        </div>
        <div className="rc-band">
          <div className="rc-band-lab">Leads arrive from →</div>
          <div className="rc-marq"><div>{[...SOURCES, ...SOURCES].map((s, i) => <span key={i}>{s}</span>)}</div></div>
        </div>
      </section>

      {/* 2 · The line + features — cream */}
      <section id="rc-line" className="rc-s1">
        <div className="rc-wrap">
          <div className="rc-sec-head">
            <div>
              <Eyebrow>One placement, start to finish</Eyebrow>
              <h2 className="rc-h2">Seven stops. Nobody waiting on a platform.</h2>
            </div>
            <p className="rc-lede">Follow one candidate from the moment a lead lands to the day they start. Tap any stop, or let the train run.</p>
          </div>
          <Reveal><Line cur={cur} go={go} hold={setHeld} /></Reveal>

          <div className="rc-sec-head rc-feat-head">
            <div>
              <Eyebrow>What it does</Eyebrow>
              <h2 className="rc-h2">Four jobs your team does by hand today.</h2>
            </div>
            <p className="rc-lede">Lead screening, client approvals, follow-ups and reporting, all on the same board instead of across sheets and WhatsApp groups.</p>
          </div>
          <div className="rc-bento">
            <Reveal className="rc-bc a">
              <div className="rc-no">01 · Lead screening</div>
              <h3>A 24-hour clock on every hand-off</h3>
              <p>Leads from Meta ads, Naukri files and resumes drop into a telecaller queue, then pass to the right recruiter. A missed clock alerts once and lands in the daily digest.</p>
              <ul><li>Meta sheet sync every 10 minutes, when switched on</li><li>Five unanswered calls close a lead automatically</li></ul>
              <div className="rc-viz">
                <div className="rc-vh"><span>Telecaller queue</span><span>Illustrative</span></div>
                <div className="rc-vr"><span>Lead · Meta</span><div className="rc-bar"><i style={{ "--w": "28%" } as CSSProperties} /></div><span className="rc-tag ok">20h left</span></div>
                <div className="rc-vr"><span>Lead · Naukri</span><div className="rc-bar"><i style={{ "--w": "78%" } as CSSProperties} /></div><span className="rc-tag warn">5h left</span></div>
                <div className="rc-vr"><span>Lead · Form</span><div className="rc-bar"><i style={{ "--w": "100%", background: "var(--ember)" } as CSSProperties} /></div><span className="rc-tag late">Overdue</span></div>
              </div>
            </Reveal>
            <Reveal className="rc-bc b" delay={0.06}>
              <div className="rc-no">02 · Client portal</div>
              <h3>Clients decide in their own door</h3>
              <p>Each client sees only their own company. They approve, schedule interviews, upload the offer letter and set the joining date themselves.</p>
              <div className="rc-viz">
                <div className="rc-vh"><span>Client portal</span><span>Illustrative</span></div>
                <div className="rc-vr"><span>Candidate</span><span /><span className="rc-tag dk">Interview</span></div>
                <div className="rc-vr"><span>Offer letter</span><span /><span className="rc-tag ok">PDF ✓</span></div>
                <div className="rc-vr"><span>Joining date</span><span /><span className="rc-tag lk">Unlocks after offer</span></div>
              </div>
            </Reveal>
            <Reveal className="rc-bc c" delay={0.04}>
              <div className="rc-no">03 · Reminders</div>
              <h3>Nudges that chase for you</h3>
              <p>When a candidate sits too long, the platform nudges the client and your admins by in-app notice and email.</p>
              <div className="rc-viz">
                <div className="rc-vh"><span>Candidate waiting</span><span>Illustrative</span></div>
                <div className="rc-vr"><span>Day 0</span><span>Sent to client</span><span className="rc-tag lk">Sent</span></div>
                <div className="rc-vr"><span>Day 2</span><span>Client + admins nudged</span><span className="rc-tag warn">Nudge</span></div>
                <div className="rc-vr"><span>Day 7</span><span>Stalled on dashboard</span><span className="rc-tag late">Flag</span></div>
              </div>
            </Reveal>
            <Reveal className="rc-bc d" delay={0.1}>
              <div className="rc-no">04 · Reporting</div>
              <h3>See which recruiter and which channel deliver</h3>
              <p>A points leaderboard shows who is mapping, closing and joining. The sourcing table shows which channel produces joiners, and lead quality is tracked by campaign.</p>
              <div className="rc-viz">
                <div className="rc-vh"><span>Joiners by channel</span><span>Sample data</span></div>
                {[["Job portal", "72%"], ["Social media", "48%"], ["Referral", "34%"], ["Partner", "18%"]].map(([n, w]) => (
                  <div key={n} className="rc-vr"><span>{n}</span><div className="rc-bar"><i style={{ "--w": w } as CSSProperties} /></div><span /></div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3 · Roles — butter */}
      <section className="rc-roles">
        <div className="rc-wrap">
          <div className="rc-sec-head">
            <div>
              <Eyebrow color="var(--wine)">Everyone gets their own door</Eyebrow>
              <h2 className="rc-h2">Five tickets. Each one opens one door.</h2>
            </div>
            <p className="rc-lede">People only see what their job needs. Access is enforced on the server, not just hidden in the menu.</p>
          </div>
          <div className="rc-tix">
            {ROLES.map((r, i) => (
              <Reveal key={r.who} delay={i * 0.06} className="rc-tk-wrap">
                <article className={`rc-tk ${r.dark ? "dark" : ""}`} style={{ background: r.bg }}>
                  <small>Gate {r.gate} · Admit one</small>
                  <h3>{r.who}</h3>
                  <div className="rc-gt">{r.line}</div>
                  <ul>{r.sees.map((s) => <li key={s}>{s}</li>)}</ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4 · Follow-up board + referrals — cream */}
      <section className="rc-s2">
        <div className="rc-wrap">
          <div className="rc-board-grid">
            <div>
              <Eyebrow>Built-in follow-up</Eyebrow>
              <h2 className="rc-h2">The board tells you what is running late.</h2>
              <p className="rc-lede" style={{ marginTop: 16 }}>Leads and candidates carry a clock. When one runs out, the right person is told once, with a daily digest for anything still waiting.</p>
              <div className="rc-times">
                {[["24h", "default clock for each lead hand-off"], ["5", "unanswered calls closes a lead"], ["2d", "waiting on a client triggers a nudge"], ["7d", "stalled flag on the dashboard"]].map(([b, s], i) => (
                  <Reveal key={b} delay={i * 0.06}><div className="rc-time"><b>{b}</b><span>{s}</span></div></Reveal>
                ))}
              </div>
            </div>
            <Reveal>
              <div className="rc-board" aria-label="Sample dashboard shown as a departure board">
                <div className="rc-board-h"><span>Today · Departures</span><span>Sample data</span></div>
                {BOARD.map((r) => (
                  <div key={r.l} className="rc-row"><span>{r.l}</span><Flip value={r.n} /><span className={`rc-status ${r.k}`}>{r.s}</span></div>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="rc-ref-grid">
            <div>
              <Eyebrow>Referrals, tracked</Eyebrow>
              <h2 className="rc-h2">Your referrers stop asking where their bonus is.</h2>
              <p className="rc-lede" style={{ marginTop: 16 }}>Referees get their own simple portal and an email at each step. You get a ledger of what is owed and what is paid.</p>
            </div>
            <Reveal>
              <div className="rc-ledger">
                <div className="rc-steps">
                  {[["1", "Referred", "Form or public link with their code", "#FFC53D"], ["2", "In pipeline", "Worked like any candidate", "#5C7CF0"], ["3", "Joined", "Referee gets an email", "#8CE0B0"], ["4", "Owed → paid", "You mark it paid; they are emailed", "#F0491F"]].map(([n, t, d, c]) => (
                    <div key={n} className="rc-sp" style={{ "--c": c } as CSSProperties}><i>{n}</i><b>{t}</b><span>{d}</span></div>
                  ))}
                </div>
                <div className="rc-ledger-note"><b>Note</b><span>Recruiter keeps the ledger and sends the emails. It does not move money.</span></div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5 · Hospitality + FAQ — blue */}
      <section className="rc-hosp">
        <div className="rc-wrap rc-hosp-grid">
          <div>
            <Eyebrow color="var(--wine)">Made for hospitality hiring</Eyebrow>
            <h2 className="rc-h2">It knows a captain from a commi.</h2>
            <p className="rc-lede">Roles are grouped by kitchen, service and corporate. Openings carry the area and the train line, because in Mumbai that decides whether someone takes the job.</p>
            <div className="rc-trio">
              {[["01", "Resume in, profile out", "Upload up to 20 resumes at once. Names, skills, experience and contact details are read into a profile you can edit."], ["02", "Match on what matters", "Skills, experience, train line and education feed a score saved with each match."], ["03", "Communication and brand level", "Record both so front-of-house roles go to the right people."]].map(([n, t, d], i) => (
                <Reveal key={n} delay={i * 0.07}><div className="rc-card"><span className="rc-ic">{n}</span><b>{t}</b><p>{d}</p></div></Reveal>
              ))}
            </div>
          </div>
          <Reveal>
            <div className="rc-match" aria-label="Illustrative match score">
              <div className="rc-mh"><span>Match card</span><span>Illustrative</span></div>
              <div className="rc-pair">
                <div className="rc-pc"><small>Candidate</small><b>Arjun K.</b><span>Barista · 3 yrs<br />Western line</span></div>
                <div className="rc-arrow">→</div>
                <div className="rc-pc"><small>Opening</small><b>Barista</b><span>Cafe · Colaba<br />Western line</span></div>
              </div>
              <div className="rc-score">
                {[["Skills", "86%", "#F0491F"], ["Experience", "70%", "#FFC53D"], ["Train line", "100%", "#5C7CF0"], ["Education", "60%", "#8CE0B0"]].map(([n, w, c]) => (
                  <div key={n} className="rc-sc"><span>{n}</span><div className="rc-bar"><i style={{ "--w": w, background: c } as CSSProperties} /></div><span /></div>
                ))}
              </div>
              <div className="rc-saved"><span>Score saved with the match</span><span className="rc-tag ok">Rule-based</span></div>
            </div>
          </Reveal>
        </div>

        <div className="rc-wrap rc-faq-grid">
          <div className="rc-faq-stick">
            <Eyebrow color="var(--wine)">Questions</Eyebrow>
            <h2 className="rc-h2">Straight answers.</h2>
            <p className="rc-lede">Short answers to what agencies ask first. Anything else, we will walk through on a demo.</p>
          </div>
          <div className="rc-qa">
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
        </div>
      </section>

      {/* 6 · CTA — orange */}
      <section className="rc-cta">
        <Reveal className="rc-cta-in">
          <Eyebrow color="var(--butter)">Ready to tidy the pipeline?</Eyebrow>
          <h2>Every lead, candidate and joining date in one place.</h2>
          <p>See Recruiter set up around your clients, your roles and the way your team already works.</p>
          <button type="button" className="rc-cta-btn" onClick={openModal}>See Recruiter in Action →</button>
          <div className="rc-cta-mono">One pipeline. Every client. Every joining.</div>
        </Reveal>
      </section>
    </div>
  );
}

/* ── styles ──────────────────────────────────────────────────────────────── */

const STYLES = `
.rc{--mint:#8CE0B0;--sand:#F4E9D6;overflow-x:clip;}
.rc-wrap{width:min(1240px,calc(100% - 48px));margin:0 auto;}
.rc-eyebrow{display:flex;align-items:center;gap:9px;margin-bottom:18px;font:700 11px var(--font-mono);letter-spacing:.13em;text-transform:uppercase;}
.rc-eyebrow span{display:block;width:8px;height:8px;border-radius:50%;flex:none;}
.rc-reveal{opacity:0;transform:translateY(20px);transition:opacity .7s cubic-bezier(.16,1,.3,1),transform .7s cubic-bezier(.16,1,.3,1);}
.rc-reveal.is-in{opacity:1;transform:none;}
.rc-h2{margin:0;font-family:var(--font-head);font-weight:800;font-size:clamp(2.1rem,4vw,3.7rem);line-height:.96;letter-spacing:-.045em;color:var(--wine);}
.rc-lede{max-width:56ch;margin:0;font-size:1.02rem;line-height:1.65;color:var(--wine-2);}
.rc-sec-head{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:end;margin-bottom:48px;}
.rc-sec-head .rc-h2{max-width:15ch;}
.rc-sec-head .rc-lede{justify-self:end;}
.rc-tag{padding:4px 9px;border-radius:99px;font:700 .58rem var(--font-mono);letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;}
.rc-tag.ok{background:var(--mint);color:var(--wine);}.rc-tag.warn{background:var(--butter);color:var(--wine);}.rc-tag.late{background:var(--ember);color:var(--cream);}.rc-tag.dk{background:var(--wine);color:var(--cream);}.rc-tag.lk{background:rgba(59,10,34,.12);color:var(--wine);}
.rc-bar{height:8px;border-radius:99px;background:rgba(59,10,34,.14);overflow:hidden;}
.rc-bar i{display:block;height:100%;width:var(--w);border-radius:99px;background:var(--wine);}

/* hero */
.rc-hero{position:relative;z-index:6;overflow:hidden;padding:126px 0 36px;background:var(--wine);color:var(--cream);border-radius:0 0 48px 48px;}
.rc-glow{position:absolute;inset:0;pointer-events:none;overflow:hidden;}
.rc-glow i{position:absolute;display:block;border-radius:50%;}
.rc-glow .a{width:760px;height:760px;right:-300px;bottom:-420px;background:var(--butter);opacity:.12;}
.rc-glow .b{width:420px;height:420px;left:-200px;top:20%;border:1px solid rgba(92,124,240,.5);}
.rc-hero-grid{position:relative;z-index:2;display:grid;grid-template-columns:1fr 1.02fr;gap:56px;align-items:center;width:min(1240px,calc(100% - 48px));margin:0 auto;}
.rc-hero-copy{max-width:600px;}
.rc-logo{display:flex;align-items:center;gap:14px;margin-bottom:28px;}
.rc-wordmark{font-family:var(--font-logo),var(--font-head),sans-serif;font-weight:800;font-size:2.1rem;letter-spacing:-.045em;line-height:.9;}
.rc-sub{margin-top:8px;font:400 .6rem var(--font-mono);letter-spacing:1.6px;text-transform:uppercase;color:rgba(251,243,228,.66);}
.rc-hero h1{margin:0 0 22px;font-family:var(--font-head);font-weight:800;font-size:clamp(2.9rem,5.2vw,5.4rem);line-height:.92;letter-spacing:-.055em;}
.rc-hero h1 span{position:relative;display:inline-block;color:var(--butter);}
.rc-hero h1 span::after{content:"";position:absolute;left:0;right:0;bottom:-.04em;height:.1em;border-radius:99px;background:var(--peri);}
.rc-hero p{max-width:46ch;margin:0 0 28px;color:rgba(251,243,228,.78);font-size:1.02rem;line-height:1.65;}
.rc-btns{display:flex;flex-wrap:wrap;gap:14px;}
.rc-btn{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:12px 26px;border-radius:12px;font:700 .9rem var(--font-body);text-decoration:none;cursor:pointer;border:1px solid transparent;transition:transform .2s ease,box-shadow .2s ease;}
.rc-btn:hover{transform:translateY(-2px);}
.rc-btn-primary{background:var(--butter);color:var(--wine);}
.rc-btn-primary:hover{box-shadow:0 10px 26px -6px rgba(255,197,61,.55);}
.rc-btn-ghost{color:var(--cream);border-color:rgba(251,243,228,.35);}
.rc-proof{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:34px;padding-top:22px;border-top:1px solid rgba(251,243,228,.18);font:400 .7rem var(--font-mono);color:rgba(251,243,228,.7);}
.rc-proof span::before{content:"✓";margin-right:7px;color:var(--mint);font-weight:700;}

/* ticket */
.rc-ticket{position:relative;display:grid;grid-template-columns:1fr 140px;max-width:580px;margin-left:auto;background:var(--cream);color:var(--wine);border-radius:22px;box-shadow:24px 30px 80px rgba(20,4,12,.55);transform:rotate(1.4deg);}
.rc-ticket::before,.rc-ticket::after{content:"";position:absolute;right:128px;width:26px;height:26px;border-radius:50%;background:var(--wine);z-index:2;}
.rc-ticket::before{top:-13px;}.rc-ticket::after{bottom:-13px;}
.rc-t-main{padding:24px 24px 22px;}
.rc-t-top{display:flex;justify-content:space-between;font:700 .6rem var(--font-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);}
.rc-t-name{margin:12px 0 2px;font:800 1.8rem var(--font-head);letter-spacing:-.04em;}
.rc-t-sub{font:400 .7rem var(--font-mono);color:var(--muted);}
.rc-stops{margin-top:18px;display:grid;}
.rc-stop{position:relative;display:grid;grid-template-columns:22px 1fr auto;gap:12px;align-items:center;padding:5px 0;font-size:.82rem;font-weight:600;opacity:.4;transition:opacity .4s;}
.rc-stop:not(:last-child)::before{content:"";position:absolute;left:10px;top:22px;bottom:-5px;width:2px;background:rgba(59,10,34,.18);}
.rc-stop i{position:relative;z-index:1;width:12px;height:12px;margin-left:5px;border-radius:50%;border:2.5px solid var(--wine);background:var(--cream);}
.rc-stop em{font:400 .6rem var(--font-mono);font-style:normal;color:var(--muted);}
.rc-stop.on{opacity:1;}
.rc-stop.on i{background:var(--c);}
.rc-stop.now i{box-shadow:0 0 0 5px color-mix(in srgb,var(--c) 35%,transparent);animation:rc-pulse 1.4s infinite;}
@keyframes rc-pulse{50%{box-shadow:0 0 0 9px transparent;}}
.rc-t-stub{display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:24px 16px;text-align:center;border-left:2px dashed rgba(59,10,34,.3);}
.rc-gate{font:800 3.4rem/1 var(--font-head);letter-spacing:-.06em;color:var(--ember);}
.rc-t-stub small{font:700 .55rem var(--font-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);}
.rc-barcode{width:100%;height:44px;background:repeating-linear-gradient(90deg,var(--wine) 0 2px,transparent 2px 4px,var(--wine) 4px 5px,transparent 5px 8px,var(--wine) 8px 11px,transparent 11px 12px);}

/* sources band (inside hero) */
.rc-band{position:relative;z-index:2;display:flex;align-items:center;gap:26px;width:min(1240px,calc(100% - 48px));margin:44px auto 0;padding-top:22px;border-top:1px solid rgba(251,243,228,.16);}
.rc-band-lab{font:700 .66rem var(--font-mono);letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;color:var(--butter);}
.rc-marq{flex:1;overflow:hidden;white-space:nowrap;-webkit-mask:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);}
.rc-marq div{display:inline-flex;gap:12px;animation:rc-slide 34s linear infinite;}
.rc-marq span{padding:9px 18px;border-radius:99px;border:2px solid var(--cream);background:transparent;color:var(--cream);font:800 .95rem var(--font-head);letter-spacing:-.02em;}
.rc-marq span:nth-child(3n){background:var(--cream);color:var(--wine);}
.rc-marq span:nth-child(5n){background:var(--butter);border-color:var(--butter);color:var(--wine);}
@keyframes rc-slide{to{transform:translateX(-50%);}}

/* cream: the line + features */
.rc-s1{position:relative;padding:112px 0;background:var(--sand);}
.rc-map{position:relative;padding:34px 34px 30px;background:#fff;border:2px solid var(--wine);border-radius:28px;box-shadow:10px 10px 0 var(--wine);overflow:hidden;}
.rc-track-scroll{overflow-x:auto;padding-bottom:6px;}
.rc-track{position:relative;height:150px;min-width:700px;margin:0 56px;}
.rc-rail{position:absolute;left:0;right:0;top:62px;height:12px;border-radius:99px;background:rgba(59,10,34,.1);}
.rc-rail-fill{position:absolute;left:0;top:62px;height:12px;border-radius:99px;background:linear-gradient(90deg,var(--ember),var(--butter) 33%,var(--peri) 55%,var(--mint));transition:width .9s cubic-bezier(.65,0,.35,1);}
.rc-st{position:absolute;top:0;width:104px;transform:translateX(-50%);text-align:center;}
.rc-st button{position:relative;z-index:2;display:block;width:36px;height:36px;margin:50px auto 0;border-radius:50%;background:var(--cream);border:4px solid var(--wine);cursor:pointer;transition:transform .25s,background .25s;}
.rc-st button:hover{transform:scale(1.15);}
.rc-st.done button{background:var(--wine);}
.rc-st.cur button{background:var(--c);transform:scale(1.25);box-shadow:0 0 0 7px color-mix(in srgb,var(--c) 30%,transparent);}
.rc-st span{position:absolute;left:0;right:0;top:100px;font:700 .8rem var(--font-head);letter-spacing:-.01em;line-height:1.15;color:var(--wine);}
.rc-st small{position:absolute;left:0;right:0;top:12px;font:700 .58rem var(--font-mono);letter-spacing:.1em;color:var(--muted);}
.rc-train{position:absolute;top:44px;left:0;z-index:3;display:grid;place-items:center;width:60px;height:42px;margin-left:-30px;background:var(--butter);border:3px solid var(--wine);border-radius:14px 14px 10px 10px;font:800 1.15rem var(--font-head);color:var(--wine);transition:left .9s cubic-bezier(.65,0,.35,1);}
.rc-train::before,.rc-train::after{content:"";position:absolute;bottom:-9px;width:12px;height:12px;border-radius:50%;background:var(--wine);}
.rc-train::before{left:10px;}.rc-train::after{right:10px;}
.rc-detail{display:grid;grid-template-columns:150px 1.3fr 1fr;gap:34px;align-items:center;margin-top:16px;padding:28px 32px;background:var(--wine);color:var(--cream);border-radius:20px;}
.rc-d-num{font:800 5.4rem/.8 var(--font-head);letter-spacing:-.07em;color:var(--c);}
.rc-chip{display:inline-block;margin-top:14px;padding:6px 13px;border-radius:99px;color:var(--wine);font:700 .62rem var(--font-mono);letter-spacing:.1em;text-transform:uppercase;}
.rc-detail h3{margin:0 0 8px;font:800 1.8rem var(--font-head);letter-spacing:-.04em;}
.rc-detail p{max-width:56ch;margin:0;font-size:.95rem;line-height:1.65;color:rgba(251,243,228,.8);}
.rc-detail ul{display:grid;gap:8px;margin:0;padding:0;list-style:none;}
.rc-detail li{padding:9px 14px;border:1px solid rgba(251,243,228,.25);border-radius:12px;font-size:.82rem;font-weight:600;}
.rc-detail li::before{content:"→ ";color:var(--butter);}
.rc-map-foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;margin-top:20px;}
.rc-legend{display:flex;flex-wrap:wrap;gap:18px;font:400 .68rem var(--font-mono);color:var(--muted);}
.rc-legend i{display:inline-block;width:10px;height:10px;margin-right:7px;border-radius:50%;vertical-align:-1px;}
.rc-pn{display:flex;gap:8px;}
.rc-pn button{width:42px;height:42px;border:2px solid var(--wine);border-radius:50%;font-weight:800;color:var(--wine);cursor:pointer;transition:background .2s,color .2s;}
.rc-pn button:hover{background:var(--wine);color:var(--cream);}

.rc-feat-head{margin-top:120px;}
.rc-bento{display:grid;grid-template-columns:repeat(12,1fr);gap:18px;}
.rc-bc{position:relative;display:flex;flex-direction:column;gap:16px;padding:28px;border:2px solid var(--wine);border-radius:26px;box-shadow:7px 7px 0 var(--wine);overflow:hidden;color:var(--wine);}
.rc-bc.a{grid-column:span 7;background:var(--butter);}
.rc-bc.b{grid-column:span 5;background:var(--mint);}
.rc-bc.c{grid-column:span 5;background:var(--cream);}
.rc-bc.d{grid-column:span 7;background:var(--peri);}
.rc-no{font:700 .62rem var(--font-mono);letter-spacing:.14em;text-transform:uppercase;opacity:.7;}
.rc-bc h3{margin:0;font:800 1.7rem var(--font-head);letter-spacing:-.04em;line-height:1;}
.rc-bc p{max-width:50ch;margin:0;font-size:.93rem;line-height:1.55;}
.rc-bc ul{display:grid;gap:6px;margin:0;padding:0;list-style:none;font-size:.84rem;font-weight:600;}
.rc-bc ul li::before{content:"●";margin-right:9px;font-size:.5rem;vertical-align:2px;}
.rc-viz{display:grid;gap:8px;margin-top:auto;padding:14px;background:rgba(255,255,255,.62);border:2px solid var(--wine);border-radius:16px;font:700 .72rem var(--font-mono);}
.rc-vh{display:flex;justify-content:space-between;font-size:.58rem;letter-spacing:.12em;text-transform:uppercase;opacity:.65;}
.rc-vr{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:7px 0;border-top:1px dashed rgba(59,10,34,.3);}
.rc-vh + .rc-vr{border-top:0;}

/* butter: roles */
.rc-roles{position:relative;padding:112px 0;background:var(--butter);border-radius:48px;overflow:hidden;}
.rc-tix{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;}
.rc-tk-wrap{height:100%;}
.rc-tk{position:relative;display:flex;flex-direction:column;height:100%;padding:56px 20px 24px;border-radius:20px;color:var(--wine);transition:transform .3s;}
.rc-tk::before,.rc-tk::after{content:"";position:absolute;top:30px;width:22px;height:22px;border-radius:50%;background:var(--butter);}
.rc-tk::before{left:-11px;}.rc-tk::after{right:-11px;}
.rc-tk:hover{transform:translateY(-8px) rotate(-1.2deg);}
.rc-tk.dark{color:var(--cream);}
.rc-tk small{position:absolute;top:34px;left:20px;font:700 .56rem var(--font-mono);letter-spacing:.14em;text-transform:uppercase;opacity:.75;}
.rc-tk h3{margin:0 0 4px;font:800 1.6rem var(--font-head);letter-spacing:-.04em;}
.rc-gt{margin-bottom:18px;font:400 .7rem var(--font-mono);opacity:.78;}
.rc-tk ul{display:grid;gap:10px;margin:0;padding:16px 0 0;list-style:none;border-top:2px dashed color-mix(in srgb,currentColor 38%,transparent);}
.rc-tk li{font-size:.84rem;font-weight:600;line-height:1.4;}
.rc-tk li::before{content:"→ ";opacity:.6;}

/* cream: board + referrals */
.rc-s2{position:relative;padding:112px 0;background:var(--sand);}
.rc-board-grid{display:grid;grid-template-columns:1fr 1.1fr;gap:60px;align-items:start;}
.rc-times{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:32px;}
.rc-time{height:100%;padding:16px 18px;background:#fff;border:2px solid var(--wine);border-radius:18px;box-shadow:5px 5px 0 var(--wine);}
.rc-time b{display:block;font:800 2.6rem/1 var(--font-head);letter-spacing:-.06em;color:var(--ember);}
.rc-time span{display:block;margin-top:8px;font-size:.8rem;line-height:1.45;color:var(--wine-2);}
.rc-board{position:sticky;top:96px;padding:20px 22px;background:#1A0710;color:var(--cream);border:2px solid var(--wine);border-radius:22px;box-shadow:12px 12px 0 var(--wine);}
.rc-board-h{display:flex;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid rgba(251,243,228,.18);font:700 .62rem var(--font-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--butter);}
.rc-row{display:grid;grid-template-columns:1fr auto 104px;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid rgba(251,243,228,.1);font:700 .85rem var(--font-mono);text-transform:uppercase;}
.rc-row:last-child{border:0;}
.rc-v{display:inline-flex;gap:3px;}
.rc-flip{position:relative;display:inline-block;min-width:1.05em;padding:3px 5px;background:#2D0A1B;border-radius:5px;text-align:center;color:var(--butter);}
.rc-flip::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:#000;opacity:.5;}
.rc-status{padding:5px 9px;border-radius:99px;text-align:center;font:700 .58rem var(--font-mono);letter-spacing:.1em;}
.rc-status.ok{background:var(--mint);color:var(--wine);}.rc-status.late{background:var(--ember);color:var(--cream);}.rc-status.wait{background:var(--butter);color:var(--wine);}

.rc-ref-grid{display:grid;grid-template-columns:.85fr 1.15fr;gap:60px;align-items:center;margin-top:120px;}
.rc-ref-grid .rc-h2{max-width:13ch;}
.rc-ledger{padding:28px;background:#fff;border:2px solid var(--wine);border-radius:26px;box-shadow:10px 10px 0 var(--wine);}
.rc-steps{position:relative;display:grid;grid-template-columns:repeat(4,1fr);}
.rc-steps::before{content:"";position:absolute;left:12%;right:12%;top:21px;height:4px;background:repeating-linear-gradient(90deg,var(--wine) 0 8px,transparent 8px 14px);opacity:.4;}
.rc-sp{position:relative;padding:0 6px;text-align:center;}
.rc-sp i{position:relative;display:grid;place-items:center;width:44px;height:44px;margin:0 auto 12px;background:var(--c);border:3px solid var(--wine);border-radius:50%;font:800 .95rem var(--font-head);font-style:normal;color:var(--wine);}
.rc-sp b{display:block;font:800 .98rem var(--font-head);letter-spacing:-.02em;color:var(--wine);}
.rc-sp span{display:block;margin-top:4px;font-size:.76rem;line-height:1.4;color:var(--wine-2);}
.rc-ledger-note{display:flex;gap:12px;align-items:flex-start;margin-top:24px;padding:14px 16px;background:var(--sand);border-radius:14px;font-size:.84rem;line-height:1.5;}
.rc-ledger-note b{margin-top:2px;padding:4px 9px;border-radius:99px;background:var(--wine);color:var(--cream);font:700 .62rem var(--font-mono);letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;}

/* blue: hospitality + faq */
.rc-hosp{position:relative;z-index:2;padding:112px 0;background:var(--peri);border-radius:48px;}
.rc-hosp .rc-lede{margin-top:16px;color:var(--wine);}
.rc-hosp-grid{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center;}
.rc-hosp-grid .rc-h2{max-width:14ch;}
.rc-trio{display:grid;gap:14px;margin-top:34px;}
.rc-card{display:grid;grid-template-columns:44px 1fr;gap:4px 16px;padding:18px 20px;background:var(--cream);border:2px solid var(--wine);border-radius:20px;box-shadow:6px 6px 0 var(--wine);}
.rc-ic{grid-row:span 2;display:grid;place-items:center;width:44px;height:44px;background:var(--butter);border:2px solid var(--wine);border-radius:14px;font:800 1.05rem var(--font-head);color:var(--wine);}
.rc-card b{font:800 1.12rem var(--font-head);letter-spacing:-.03em;color:var(--wine);}
.rc-card p{margin:0;font-size:.88rem;line-height:1.55;color:var(--wine-2);}
.rc-match{padding:26px;background:var(--cream);border:2px solid var(--wine);border-radius:26px;box-shadow:10px 10px 0 var(--wine);transform:rotate(-1.2deg);}
.rc-mh{display:flex;justify-content:space-between;margin-bottom:16px;font:700 .6rem var(--font-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);}
.rc-pair{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;}
.rc-pc{padding:14px;background:#fff;border:2px solid var(--wine);border-radius:16px;}
.rc-pc small{display:block;margin-bottom:6px;font:700 .54rem var(--font-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);}
.rc-pc b{display:block;font:800 1.2rem var(--font-head);letter-spacing:-.03em;color:var(--wine);}
.rc-pc span{display:block;margin-top:4px;font:400 .66rem var(--font-mono);line-height:1.5;color:var(--muted);}
.rc-arrow{font:800 1.5rem var(--font-head);color:var(--wine);}
.rc-score{display:grid;gap:11px;margin-top:18px;}
.rc-sc{display:grid;grid-template-columns:96px 1fr 22px;gap:12px;align-items:center;font:700 .66rem var(--font-mono);text-transform:uppercase;letter-spacing:.06em;color:var(--wine);}
.rc-sc .rc-bar{height:12px;}
.rc-saved{display:flex;justify-content:space-between;align-items:center;margin-top:18px;padding-top:14px;border-top:2px dashed rgba(59,10,34,.3);font:700 .66rem var(--font-mono);text-transform:uppercase;color:var(--wine);}

.rc-faq-grid{display:grid;grid-template-columns:.85fr 1.15fr;gap:70px;align-items:start;margin-top:110px;}
.rc-faq-grid .rc-h2{max-width:11ch;}
.rc-faq-stick{position:sticky;top:100px;}
.rc-faq-stick .rc-lede{margin-top:16px;}
.rc-qa details{border-top:1px solid rgba(59,10,34,.35);}
.rc-qa details:last-child{border-bottom:1px solid rgba(59,10,34,.35);}
.rc-qa summary{display:flex;justify-content:space-between;gap:14px;padding:20px 0;cursor:pointer;list-style:none;font:700 1.1rem var(--font-head);letter-spacing:-.02em;color:var(--wine);}
.rc-qa summary::-webkit-details-marker{display:none;}
.rc-qa summary::after{content:"+";flex:none;font:400 1.4rem/1 var(--font-mono);transition:transform .2s;}
.rc-qa details[open] summary::after{transform:rotate(45deg);}
.rc-qa details p{max-width:54ch;margin:0 0 20px;font-size:.94rem;line-height:1.7;color:var(--wine);}

/* orange: cta (tucks under the blue section, like Dishigen) */
.rc-cta{position:relative;z-index:1;margin-top:-48px;padding:150px 0 90px;background:var(--ember);color:var(--cream);}
.rc-cta-in{display:flex;flex-direction:column;align-items:center;width:min(760px,calc(100% - 48px));margin:0 auto;text-align:center;}
.rc-cta-in .rc-eyebrow{justify-content:center;}
.rc-cta h2{max-width:17ch;margin:0;font-family:var(--font-head);font-weight:800;font-size:clamp(2.4rem,5vw,4.6rem);line-height:.96;letter-spacing:-.045em;color:var(--cream);}
.rc-cta p{max-width:46ch;margin:18px 0 30px;font-size:1rem;line-height:1.55;color:#FFE2D8;}
.rc-cta-btn{padding:15px 38px;border:none;border-radius:10px;background:var(--wine);color:var(--cream);font:700 .92rem var(--font-body);cursor:pointer;transition:transform .2s ease,box-shadow .2s ease;}
.rc-cta-btn:hover{transform:translateY(-2px);box-shadow:0 10px 24px -6px rgba(59,10,34,.5);}
.rc-cta-mono{margin-top:22px;font:400 11px var(--font-mono);letter-spacing:.08em;text-transform:uppercase;color:rgba(251,243,228,.7);}

@media(max-width:1060px){
  .rc-tix{grid-template-columns:repeat(3,1fr);}
  .rc-detail{grid-template-columns:110px 1fr;}
  .rc-detail ul{grid-column:1/-1;grid-template-columns:repeat(2,1fr);}
}
@media(max-width:900px){
  .rc-hero{padding-top:105px;}
  .rc-hero-grid,.rc-board-grid,.rc-ref-grid,.rc-hosp-grid,.rc-faq-grid,.rc-sec-head{grid-template-columns:1fr;gap:36px;}
  .rc-sec-head .rc-lede{justify-self:start;}
  .rc-ticket{margin:0;transform:none;max-width:none;}
  .rc-bc.a,.rc-bc.b,.rc-bc.c,.rc-bc.d{grid-column:1/-1;}
  .rc-board,.rc-faq-stick{position:static;}
  .rc-tix{grid-template-columns:repeat(2,1fr);}
  .rc-band{flex-direction:column;align-items:flex-start;gap:12px;}.rc-marq{width:100%;}
  .rc-feat-head,.rc-ref-grid,.rc-faq-grid{margin-top:80px;}
}
@media(max-width:640px){
  .rc-wrap,.rc-hero-grid,.rc-band{width:calc(100% - 32px);}
  .rc-tix{grid-template-columns:1fr;}
  .rc-map{padding:22px 14px;}.rc-track{margin:0 40px;}
  .rc-detail{grid-template-columns:1fr;padding:22px;gap:18px;}
  .rc-detail ul{grid-template-columns:1fr;}.rc-d-num{font-size:3.6rem;}
  .rc-times{grid-template-columns:1fr;}
  .rc-pair{grid-template-columns:1fr;}.rc-arrow{justify-self:center;transform:rotate(90deg);}
  .rc-steps{grid-template-columns:1fr 1fr;gap:22px 8px;}.rc-steps::before{display:none;}
  .rc-row{grid-template-columns:1fr auto 86px;font-size:.74rem;gap:8px;}
  .rc-ticket{grid-template-columns:1fr 104px;}.rc-ticket::before,.rc-ticket::after{right:92px;}
  .rc-gate{font-size:2.6rem;}
  .rc-s1,.rc-roles,.rc-s2,.rc-hosp{padding:84px 0;}
}
@media(prefers-reduced-motion:reduce){
  .rc-reveal,.rc-marq div,.rc-stop.now i{animation:none !important;transition:none !important;opacity:1 !important;transform:none !important;}
  .rc-rail-fill,.rc-train,.rc-tk,.rc-btn,.rc-cta-btn{transition:none !important;}
}
`;
