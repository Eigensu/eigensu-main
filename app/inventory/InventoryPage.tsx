"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { useModal } from "../components/PageShell";
import { ProductKey } from "../components/Brand";
import { PRODUCTS } from "../lib/products";

/**
 * /inventory: bespoke product page ("the ledger"), adapted from design-previews/Inventory landing page v4.html.
 * Copy is based on the product card in lib/products.ts and Services (setup + import). It has NOT been checked
 * against the Inventory codebase yet: names, numbers and the sample stock are illustrative.
 *
 * Background order, same as Dishigen: wine → cream → butter → cream → blue → orange.
 */

const KEY = PRODUCTS.find((p) => p.slug === "inventory")!.key;
const HAND = "'Bradley Hand','Segoe Print','Comic Sans MS',cursive";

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
  return <div ref={ref} className={`iv-reveal ${on ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}s` }}>{children}</div>;
}

function Eyebrow({ children, color = "var(--ember)" }: { children: ReactNode; color?: string }) {
  return <div className="iv-eyebrow" style={{ color }}><span style={{ background: color }} />{children}</div>;
}

function usePrefersReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => { setR(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  return r;
}

/** Anything the visitor can pick up and move. */
function useDrag() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState(false);
  const start = useRef({ sx: 0, sy: 0, ox: 0, oy: 0 });
  const handlers = {
    onPointerDown: (e: RPointerEvent<HTMLElement>) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
      setDrag(true);
    },
    onPointerMove: (e: RPointerEvent<HTMLElement>) => {
      if (!drag) return;
      setPos({ x: start.current.ox + e.clientX - start.current.sx, y: start.current.oy + e.clientY - start.current.sy });
    },
    onPointerUp: () => setDrag(false),
    onPointerCancel: () => setDrag(false),
  };
  return { pos, drag, handlers };
}

const BURST = "0,-56 9.8,-42.9 24.3,-50.5 27.4,-34.4 43.8,-34.9 39.6,-19.1 54.6,-12.5 44,0 54.6,12.5 39.6,19.1 43.8,34.9 27.4,34.4 24.3,50.5 9.8,42.9 0,56 -9.8,42.9 -24.3,50.5 -27.4,34.4 -43.8,34.9 -39.6,19.1 -54.6,12.5 -44,0 -54.6,-12.5 -39.6,-19.1 -43.8,-34.9 -27.4,-34.4 -24.3,-50.5 -9.8,-42.9";

function Sticker({ fill, color, className, children }: { fill: string; color: string; className: string; children: ReactNode }) {
  const { pos, drag, handlers } = useDrag();
  return (
    <div className={`iv-stk ${className} ${drag ? "drag" : ""}`} title="Drag me" style={{ translate: `${pos.x}px ${pos.y}px`, color }} {...handlers}>
      <svg viewBox="-60 -60 120 120" aria-hidden="true"><polygon points={BURST} fill={fill} /></svg>
      <div className="iv-stk-t">{children}</div>
    </div>
  );
}

function Note({ className, children }: { className: string; children: ReactNode }) {
  const { pos, drag, handlers } = useDrag();
  return <div className={`iv-note ${className} ${drag ? "drag" : ""}`} style={{ translate: `${pos.x}px ${pos.y}px` }} {...handlers}>{children}</div>;
}

/* ── data ────────────────────────────────────────────────────────────────── */

type Item = { n: string; l: string; q: number };
const START_ITEMS: Item[] = [
  { n: "Arabica beans 1kg", l: "Bandra", q: 42 },
  { n: "Oat milk 1L", l: "Andheri", q: 12 },
  { n: "Paper cups 12oz", l: "Warehouse", q: 1800 },
  { n: "Croissant dough", l: "Bandra", q: 24 },
  { n: "Cold brew bottles", l: "Andheri", q: 58 },
];
const AUDIENCE = ["Retail shops", "Restaurants & cafés", "Warehouses", "Distributors", "Multi-store chains", "Bakeries", "Cloud kitchens", "Month-end reconcilers"];

const FAQ = [
  { q: "Who is Inventory for?", a: "Retail, F&B and warehouse businesses that hold stock in more than one place, or are tired of recounting at month-end." },
  { q: "Can it handle more than one store?", a: "Yes. Stock is tracked per location, and transfers are recorded." },
  { q: "Can you bring in our spreadsheets?", a: "Yes. As part of setup we import your stock, purchases and locations." },
  { q: "Can it be shaped around how we work?", a: "Yes. Every Eigensu product can be adapted to your process." },
  { q: "How do I see it working?", a: "Book a demo and we'll walk through it with your kind of stock." },
];

function StockRows({ items }: { items: Item[] }) {
  return (
    <>
      {items.map((r) => {
        const low = r.q <= 6;
        return (
          <div key={r.n} className={`iv-tr ${low ? "low" : ""}`}>
            <span>{r.n}</span><small>{r.l}</small><span className="q">{r.q.toLocaleString("en-IN")}{low ? " ↓" : ""}</span>
          </div>
        );
      })}
    </>
  );
}

/* ── hero live panel ─────────────────────────────────────────────────────── */

function HeroPanel() {
  const reduced = usePrefersReducedMotion();
  const [items, setItems] = useState(START_ITEMS);
  const [moves, setMoves] = useState(128);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setItems((prev) => prev.map((it, i) => {
        if (i === 1) return { ...it, q: it.q > 6 ? Math.max(0, it.q - Math.ceil(Math.random() * 3)) : 12 };
        if (i === 0) return { ...it, q: it.q + (Math.random() < 0.5 ? -1 : 1) };
        return it;
      }));
      setMoves((m) => m + 1);
    }, 1500);
    return () => window.clearInterval(id);
  }, [reduced]);

  const low = items[1].q <= 6;
  return (
    <div className="iv-panel-wrap">
      <div className="iv-panel" aria-label="Illustration of a live stock table, sample data">
        <div className="iv-p-head"><span>stock · 3 locations · sample data</span><span className="iv-live">live</span></div>
        <div className="iv-tbl"><div className="iv-scan" /><StockRows items={items} /></div>
        <div className={`iv-toast ${low ? "on" : ""}`}>⚑ Oat milk below reorder level at Andheri</div>
        <div className="iv-mini"><div><b>3</b><span>Locations</span></div><div><b>{moves}</b><span>Movements today</span></div><div><b>0</b><span>Unlogged changes</span></div></div>
      </div>
      <Sticker fill="#F0491F" color="#FBF3E4" className="h-stk"><div><b>0</b>unlogged<br />changes</div></Sticker>
    </div>
  );
}

/* ── before / after ──────────────────────────────────────────────────────── */

function BeforeAfter() {
  const reduced = usePrefersReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(50);
  const dragging = useRef(false);
  const hinted = useRef(false);
  const set = (v: number) => setX(Math.min(92, Math.max(8, v)));
  const fromEv = (e: RPointerEvent<HTMLDivElement>) => {
    const r = boxRef.current!.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
  };

  // A little wiggle the first time it scrolls into view, so people know it moves.
  useEffect(() => {
    const el = boxRef.current;
    if (!el || reduced) return;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || hinted.current) return;
      hinted.current = true;
      const t0 = performance.now();
      const step = (t: number) => {
        const k = (t - t0) / 1600;
        if (k >= 1 || dragging.current) return;
        set(50 + Math.sin(k * Math.PI * 2) * (22 * (1 - k)));
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.55 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") set(x - 4);
    else if (e.key === "ArrowRight") set(x + 4);
    else if (e.key === "Home") set(8);
    else if (e.key === "End") set(92);
    else return;
    e.preventDefault();
    hinted.current = true;
  };

  return (
    <div
      ref={boxRef}
      className="iv-ba"
      style={{ "--x": `${x}%` } as CSSProperties}
      onPointerDown={(e) => { dragging.current = true; hinted.current = true; e.currentTarget.setPointerCapture(e.pointerId); fromEv(e); }}
      onPointerMove={(e) => { if (dragging.current) fromEv(e); }}
      onPointerUp={() => { dragging.current = false; }}
      onPointerCancel={() => { dragging.current = false; }}
    >
      <div className="iv-layer iv-after">
        <span className="iv-lab">With Inventory</span>
        <div className="iv-tbl"><StockRows items={START_ITEMS} /></div>
      </div>
      <div className="iv-layer iv-before">
        <span className="iv-lab">Before</span>
        <Note className="n1">&quot;Oat milk? ask Ravi&quot;</Note>
        <Note className="n2">Andheri count — Tues?</Note>
        <Note className="n3">PO sent?? check mail</Note>
        <div className="iv-sheet">
          <span>Item</span><span>Bandra</span><span>Andheri</span><span>Warehouse</span>
          <span>Arabica 1kg</span><span>42</span><span className="x">31</span><span>??</span>
          <span>Oat milk 1L</span><span>—</span><span className="x">12</span><span>6?</span>
          <span>Paper cups</span><span>1800</span><span>?</span><span className="x">1750</span>
          <span>Croissant dough</span><span className="x">24</span><span>20</span><span>—</span>
        </div>
        <div className="iv-scrawl">month-end: recount all 3</div>
      </div>
      <div className="iv-handle" role="slider" tabIndex={0} aria-label="Compare before and after" aria-valuemin={8} aria-valuemax={92} aria-valuenow={Math.round(x)} onKeyDown={onKey} />
    </div>
  );
}

/* ── the four jobs ───────────────────────────────────────────────────────── */

function BinsCard() {
  const [moved, setMoved] = useState(false);
  const v = moved ? [42, 26, 60] : [42, 6, 80];
  return (
    <Reveal className="iv-jc-wrap">
      <article className="iv-jc c1">
        <span className="iv-num">01</span><span className="iv-tag">Stock</span>
        <h3>Live stock levels per location</h3>
        <p>See what is on hand at each store and warehouse, and move stock between them without losing track.</p>
        <button type="button" className="iv-act" onClick={() => setMoved((m) => !m)}>{moved ? "Undo transfer" : "Transfer 20 · Warehouse → Andheri"}</button>
        <div className="iv-bins" aria-label="Sample stock per location">
          {["Bandra", "Andheri", "Warehouse"].map((n, i) => (
            <div key={n} className="iv-bin" style={{ "--h": `${Math.min(95, (v[i] / 90) * 100 + 8)}%` } as CSSProperties}><b>{v[i]}</b><i /><span>{n}</span></div>
          ))}
        </div>
      </article>
    </Reveal>
  );
}

function PoCard() {
  const { ref, on } = useReveal(0.9);
  const [done, setDone] = useState(false);
  const seen = useRef(false);
  useEffect(() => {
    if (!on || seen.current) return;
    seen.current = true;
    const t = window.setTimeout(() => setDone(true), 600);
    return () => window.clearTimeout(t);
  }, [on]);
  return (
    <Reveal className="iv-jc-wrap" delay={0.07}>
      <article className="iv-jc c2">
        <span className="iv-num">02</span><span className="iv-tag">Buying</span>
        <h3>Purchase orders and suppliers</h3>
        <p>Raise purchase orders, keep supplier details together and receive stock against what you ordered.</p>
        <button type="button" className="iv-act" onClick={() => setDone((d) => !d)}>{done ? "Undo" : "Receive stock"}</button>
        <div ref={ref} className={`iv-po ${done ? "done" : ""}`}>
          <span className="iv-stamp">Received</span>
          <div><span>PO-0142 · Bean Co.</span><span>₹ 18,400</span></div>
          <div><span>Arabica beans × 30</span><span>30 / 30</span></div>
          <div><span>Oat milk × 48</span><span>48 / 48</span></div>
        </div>
      </article>
    </Reveal>
  );
}

function GaugeCard() {
  const [v, setV] = useState(40);
  const low = v <= 12;
  return (
    <Reveal className="iv-jc-wrap" delay={0.04}>
      <article className="iv-jc c3">
        <span className="iv-num">03</span><span className="iv-tag">Alerts</span>
        <h3>Low-stock alerts before you run out</h3>
        <p>Set a reorder level for each item. When stock falls below it, it is flagged while there&apos;s still time.</p>
        <div className="iv-gauge">
          <div className={`iv-gbar ${low ? "low" : ""}`} style={{ "--g": `${(v / 60) * 100}%` } as CSSProperties}><i /><u /></div>
          <div className="iv-gcap"><span>Oat milk · Andheri · <b>{v}</b> left</span><span>┆ reorder level</span></div>
          <input type="range" min={0} max={60} value={v} onChange={(e) => setV(+e.target.value)} aria-label="Oat milk stock on hand at Andheri" />
        </div>
        <div className={`iv-alert ${low ? "on" : ""}`}>⚑ Below reorder level</div>
      </article>
    </Reveal>
  );
}

const EVENTS: [string, string, "in" | "out"][] = [
  ["Sale", "Oat milk × 2", "out"], ["Received", "PO-0142 · Beans × 30", "in"], ["Transfer", "WH → Andheri · cups × 200", "in"],
  ["Adjust", "Croissant dough −1 · damaged", "out"], ["Sale", "Cold brew × 4", "out"], ["Received", "PO-0143 · Cups × 600", "in"],
];

function TapeCard() {
  const reduced = usePrefersReducedMotion();
  const [lines, setLines] = useState<{ id: number; a: string; b: string; c: "in" | "out"; t: string }[]>([]);
  const idRef = useRef(0);
  const tiRef = useRef(0);

  const add = (ev?: [string, string, "in" | "out"]) => {
    const [a, b, c] = ev ?? EVENTS[tiRef.current++ % EVENTS.length];
    const t = new Date().toTimeString().slice(0, 5);
    setLines((l) => [{ id: idRef.current++, a, b, c, t }, ...l].slice(0, 8));
  };

  // Times come from the browser clock, so the tape only fills in after mount.
  useEffect(() => {
    for (let i = 0; i < 5; i++) add();
    if (reduced) return;
    const id = window.setInterval(() => add(), 2400);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  const sales = ["Arabica × 1", "Paper cups × 50", "Croissant dough × 3"];
  return (
    <Reveal className="iv-jc-wrap" delay={0.1}>
      <article className="iv-jc c4">
        <span className="iv-num">04</span><span className="iv-tag">Audit</span>
        <h3>A full movement history</h3>
        <p>Every addition, sale, transfer and adjustment is logged, so a number on screen can always be explained. Built for month-end and audits.</p>
        <button type="button" className="iv-act" onClick={() => add(["Sale", sales[Math.floor(Math.random() * sales.length)], "out"])}>+ Log a sale</button>
        <div className="iv-tape" aria-label="Sample movement log">
          {lines.map((l) => (
            <div key={l.id}><span><b className={l.c === "out" ? "out" : ""}>{l.a}</b> · {l.b}</span><span>{l.t}</span></div>
          ))}
        </div>
      </article>
    </Reveal>
  );
}

/* ── month-end moment ────────────────────────────────────────────────────── */

function MonthEnd() {
  const reduced = usePrefersReducedMotion();
  const { ref, on } = useReveal(0.5);
  const [num, setNum] = useState(3);
  const [go, setGo] = useState(false);

  useEffect(() => {
    if (!on) return;
    if (reduced) { setGo(true); setNum(0); return; }
    let id = 0;
    const t = window.setTimeout(() => {
      setGo(true);
      let n = 3;
      id = window.setInterval(() => { n--; setNum(n); if (n <= 0) window.clearInterval(id); }, 380);
    }, 500);
    return () => { window.clearTimeout(t); window.clearInterval(id); };
  }, [on, reduced]);

  return (
    <div ref={ref} className={`iv-split ${go ? "on" : ""}`}>
      <div className="iv-m-a">
        <Eyebrow>Month-end, today</Eyebrow>
        <div className="iv-m-h"><s>Recount<br />all 3.</s></div>
        <span className="iv-hand">( every. single. month. )</span>
      </div>
      <div className="iv-m-b">
        <Eyebrow color="var(--butter)">With Inventory</Eyebrow>
        <h3>One count.<br />Every location.<br />Fully logged.</h3>
        <div className="iv-m-num"><b>{num}</b><span>locations<br />to recount</span></div>
      </div>
    </div>
  );
}

/* ── page ────────────────────────────────────────────────────────────────── */

export default function InventoryPage() {
  const { openModal } = useModal();

  return (
    <div className="iv" style={{ background: "var(--bg)" }}>
      <style>{STYLES}</style>

      {/* 1 · Hero — wine */}
      <section className="iv-hero">
        <div className="iv-glow" aria-hidden="true"><i className="a" /><i className="b" /></div>
        <div className="iv-hero-grid">
          <div className="iv-hero-copy">
            <div className="iv-logo">
              <ProductKey spec={KEY} size={58} tone="dark" title="Inventory logo" />
              <div>
                <div className="iv-wordmark">inventory</div>
                <div className="iv-sub">by eigensu · for retail, f&amp;b and warehouses</div>
              </div>
            </div>
            <h1>The count on screen <span className="iv-pill">matches</span> the count <u>on the shelf.</u></h1>
            <p>Stock, purchases and movements across every store and warehouse. Every change is logged, low stock is flagged before it runs out, and month-end stops being a recount.</p>
            <div className="iv-btns">
              <button type="button" className="iv-btn iv-btn-primary" onClick={openModal}>Book a Demo</button>
              <a href="#iv-ba" className="iv-btn iv-btn-ghost">See the difference ↓</a>
            </div>
            <div className="iv-proof"><span>Stock per location</span><span>Every change logged</span><span>Low-stock flags</span></div>
          </div>
          <HeroPanel />
        </div>
        <div className="iv-band">
          <div className="iv-band-lab">Built for →</div>
          <div className="iv-marq"><div>{[...AUDIENCE, ...AUDIENCE].map((s, i) => <span key={i}>{s}</span>)}</div></div>
        </div>
      </section>

      {/* 2 · Before / after — cream */}
      <section id="iv-ba" className="iv-s1">
        <div className="iv-wrap">
          <Eyebrow>The problem, and the fix</Eyebrow>
          <div className="iv-top">
            <h2 className="iv-h2">Drag. Watch the <em>guesswork</em> disappear.</h2>
            <p className="iv-lede">Stock kept in sheets, messages and memory drifts. One logged ledger doesn&apos;t.</p>
          </div>
          <Reveal><BeforeAfter /></Reveal>
          <div className="iv-three">
            {[["01", "Sheets drift", "Counts in spreadsheets go stale the moment stock moves."], ["02", "Messages get lost", "“Did the PO go out?” shouldn't depend on someone's inbox."], ["03", "Memory isn't a ledger", "One logged record replaces asking around at month-end."]].map(([n, t, d], i) => (
              <Reveal key={n} delay={i * 0.07}><div><i>{n}</i><b>{t}</b><span>{d}</span></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3 · What's inside — butter */}
      <section className="iv-in">
        <div className="iv-wrap">
          <Eyebrow color="var(--wine)">What&apos;s inside</Eyebrow>
          <div className="iv-top">
            <h2 className="iv-h2">Four jobs. One source of <em>truth.</em></h2>
            <p className="iv-lede">Stock, buying, alerts and audit sit on the same ledger, so a number on screen can always be explained.</p>
          </div>
          <div className="iv-grid">
            <BinsCard /><PoCard /><GaugeCard /><TapeCard />
          </div>
        </div>
      </section>

      {/* 4 · Month-end + getting started — cream */}
      <section className="iv-s2">
        <div className="iv-wrap">
          <Reveal><MonthEnd /></Reveal>

          <div className="iv-start">
            <Eyebrow>Getting started</Eyebrow>
            <div className="iv-top">
              <h2 className="iv-h2">From your sheets to live stock in three tags.</h2>
              <p className="iv-lede">We do the setup with you, so your team starts from the numbers you already have.</p>
            </div>
            <div className="iv-tags">
              {[["01", "Tell us how you stock", "Your locations, items and suppliers, named and grouped the way you already do."], ["02", "We set up and import your sheets", "Stock, purchases and locations are brought across from the spreadsheets you use today."], ["03", "Run on it", "Your team records movements as they happen, and the count on screen stays true."]].map(([n, t, d], i) => (
                <Reveal key={n} delay={i * 0.07} className="iv-pt-wrap">
                  <article className="iv-pt"><span className="iv-hole" /><div className="n">{n}</div><h3>{t}</h3><p>{d}</p><div className="iv-bc" /></article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5 · FAQ — blue */}
      <section className="iv-faq">
        <div className="iv-wrap iv-faq-grid">
          <div className="iv-faq-stick">
            <Eyebrow color="var(--wine)">Questions</Eyebrow>
            <h2 className="iv-h2">Quick answers.</h2>
            <p className="iv-lede">Anything else, we will walk through on a demo with your kind of stock.</p>
          </div>
          <div className="iv-faq-list">
            <Sticker fill="#8CE0B0" color="#3B0A22" className="f-stk">ask<br />away</Sticker>
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
        </div>
      </section>

      {/* 6 · CTA — orange */}
      <section className="iv-cta">
        <div className="iv-sun" aria-hidden="true" />
        <Reveal className="iv-cta-in">
          <Eyebrow color="var(--butter)">Ready to trust your numbers?</Eyebrow>
          <h2>Stop recounting. <span>Start knowing.</span></h2>
          <p>See Inventory with your kind of stock, and what setup would look like for your locations.</p>
          <button type="button" className="iv-cta-btn" onClick={openModal}>See Inventory in Action →</button>
          <div className="iv-cta-mono">One count. Every location. Fully logged.</div>
        </Reveal>
      </section>
    </div>
  );
}

/* ── styles ──────────────────────────────────────────────────────────────── */

const STYLES = `
.iv{--mint:#8CE0B0;--sand:#F4E9D6;overflow-x:clip;}
.iv-wrap{width:min(1240px,calc(100% - 48px));margin:0 auto;}
.iv-eyebrow{display:flex;align-items:center;gap:9px;margin-bottom:16px;font:700 11px var(--font-mono);letter-spacing:.13em;text-transform:uppercase;}
.iv-eyebrow span{display:block;width:8px;height:8px;border-radius:50%;flex:none;}
.iv-reveal{opacity:0;transform:translateY(20px);transition:opacity .7s cubic-bezier(.16,1,.3,1),transform .7s cubic-bezier(.16,1,.3,1);}
.iv-reveal.is-in{opacity:1;transform:none;}
.iv-h2{margin:0;font-family:var(--font-head);font-weight:800;font-size:clamp(2.5rem,6vw,5rem);line-height:.9;letter-spacing:-.05em;color:var(--wine);}
.iv-h2 em{font-style:normal;color:var(--ember);}
.iv-in .iv-h2 em{color:var(--wine);text-decoration:underline;text-decoration-thickness:.07em;text-underline-offset:.1em;}
.iv-lede{max-width:46ch;margin:0;line-height:1.65;color:var(--wine-2);}
.iv-top{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:end;margin-bottom:40px;}
.iv-top .iv-lede{justify-self:end;}

/* draggables */
.iv-stk{position:absolute;z-index:6;touch-action:none;user-select:none;cursor:grab;}
.iv-stk.drag{cursor:grabbing;z-index:30;}
.iv-stk svg{display:block;width:100%;height:100%;}
.iv-stk-t{position:absolute;inset:0;display:grid;place-items:center;padding:18%;text-align:center;font:800 .78rem/1 var(--font-head);letter-spacing:-.02em;}
.iv-stk-t b{display:block;font:800 2.2rem/.9 var(--font-head);letter-spacing:-.05em;}
.iv-stk.h-stk{width:128px;height:128px;right:-22px;top:-52px;rotate:10deg;}
.iv-stk.f-stk{width:104px;height:104px;right:-8px;top:-52px;rotate:12deg;}

/* hero */
.iv-hero{position:relative;z-index:6;overflow:hidden;padding:126px 0 36px;background:var(--wine);color:var(--cream);border-radius:0 0 48px 48px;}
.iv-glow{position:absolute;inset:0;pointer-events:none;overflow:hidden;}
.iv-glow i{position:absolute;display:block;border-radius:50%;}
.iv-glow .a{width:760px;height:760px;right:-300px;bottom:-420px;background:var(--basil);opacity:.55;}
.iv-glow .b{width:420px;height:420px;left:-200px;top:18%;border:1px solid rgba(140,224,176,.35);}
.iv-hero-grid{position:relative;z-index:2;display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center;width:min(1240px,calc(100% - 48px));margin:0 auto;}
.iv-hero-copy{max-width:620px;}
.iv-logo{display:flex;align-items:center;gap:14px;margin-bottom:28px;}
.iv-wordmark{font-family:var(--font-logo),var(--font-head),sans-serif;font-weight:800;font-size:2.1rem;letter-spacing:-.045em;line-height:.9;}
.iv-sub{margin-top:8px;font:400 .6rem var(--font-mono);letter-spacing:1.6px;text-transform:uppercase;color:rgba(251,243,228,.66);}
.iv-hero h1{margin:0 0 22px;font-family:var(--font-head);font-weight:800;font-size:clamp(2.8rem,5.6vw,5.5rem);line-height:.92;letter-spacing:-.055em;}
.iv-pill{display:inline-block;margin-right:.1em;padding:.1em .5em .15em;border-radius:99px;background:var(--butter);color:var(--wine);font-size:.55em;letter-spacing:-.03em;vertical-align:.28em;rotate:-3deg;}
.iv-hero h1 u{position:relative;text-decoration:none;color:var(--mint);}
.iv-hero h1 u::after{content:"";position:absolute;left:0;right:0;bottom:-.03em;height:.09em;border-radius:99px;background:var(--butter);}
.iv-hero p{max-width:48ch;margin:0 0 28px;color:rgba(251,243,228,.78);font-size:1.02rem;line-height:1.65;}
.iv-btns{display:flex;flex-wrap:wrap;gap:12px;}
.iv-btn{display:inline-flex;align-items:center;min-height:48px;padding:12px 26px;border-radius:99px;font:700 .9rem var(--font-body);text-decoration:none;cursor:pointer;border:1.5px solid transparent;transition:transform .2s ease,box-shadow .2s ease;}
.iv-btn:hover{transform:translateY(-2px);}
.iv-btn-primary{background:var(--mint);color:var(--wine);}
.iv-btn-primary:hover{box-shadow:0 10px 26px -6px rgba(140,224,176,.5);}
.iv-btn-ghost{color:var(--cream);border-color:rgba(251,243,228,.4);}
.iv-proof{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:30px;padding-top:20px;border-top:1px solid rgba(251,243,228,.18);font:400 .7rem var(--font-mono);color:rgba(251,243,228,.72);}
.iv-proof span::before{content:"✓";margin-right:7px;color:var(--mint);font-weight:700;}

.iv-panel-wrap{position:relative;justify-self:end;width:100%;max-width:580px;}
.iv-panel{position:relative;padding:20px;background:var(--cream);color:var(--wine);border-radius:26px;box-shadow:24px 30px 80px rgba(20,4,12,.55);rotate:1.4deg;}
.iv-p-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font:400 .66rem var(--font-mono);color:var(--muted);}
.iv-live{display:inline-flex;gap:6px;align-items:center;color:var(--basil);font-weight:700;}
.iv-live::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--basil);animation:iv-pulse 1.6s infinite;}
@keyframes iv-pulse{50%{opacity:.25;}}
.iv-tbl{position:relative;overflow:hidden;background:#fff;border:1px solid rgba(59,10,34,.14);border-radius:14px;}
.iv-tr{display:grid;grid-template-columns:1.5fr .9fr 74px;gap:10px;align-items:center;padding:12px 14px;border-top:1px solid rgba(59,10,34,.1);font-size:.82rem;font-weight:600;color:var(--wine);transition:background .4s;}
.iv-tr:first-of-type{border-top:0;}
.iv-tr small{font:400 .66rem var(--font-mono);color:var(--muted);}
.iv-tr .q{font:700 .8rem var(--font-mono);text-align:right;}
.iv-tr.low{background:rgba(255,197,61,.3);}.iv-tr.low .q{color:#9A3412;}
.iv-scan{position:absolute;left:0;right:0;top:-46px;z-index:2;height:46px;background:linear-gradient(180deg,transparent,rgba(15,77,46,.16));border-bottom:2px solid var(--basil);animation:iv-scan 4s ease-in-out infinite;pointer-events:none;}
@keyframes iv-scan{0%{top:-46px;}70%,100%{top:100%;}}
.iv-toast{display:flex;gap:10px;align-items:center;min-height:40px;margin-top:12px;padding:10px 13px;background:var(--butter);border-radius:12px;font:400 .7rem var(--font-mono);opacity:0;transform:translateY(8px);transition:.5s;}
.iv-toast.on{opacity:1;transform:none;}
.iv-mini{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;}
.iv-mini div{padding:10px 12px;background:var(--sand);border-radius:12px;}
.iv-mini b{display:block;font:800 1.3rem var(--font-head);letter-spacing:-.04em;}
.iv-mini span{font:400 .56rem var(--font-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);}

.iv-band{position:relative;z-index:2;display:flex;align-items:center;gap:22px;width:min(1240px,calc(100% - 48px));margin:44px auto 0;padding-top:22px;border-top:1px solid rgba(251,243,228,.16);}
.iv-band-lab{font:700 .66rem var(--font-mono);letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;color:var(--mint);}
.iv-marq{flex:1;overflow:hidden;white-space:nowrap;-webkit-mask:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);}
.iv-marq div{display:inline-flex;gap:12px;animation:iv-slide 34s linear infinite;}
.iv-marq span{padding:9px 18px;border:2px solid var(--cream);border-radius:99px;color:var(--cream);font:800 .95rem var(--font-head);letter-spacing:-.02em;}
.iv-marq span:nth-child(3n){background:var(--cream);color:var(--wine);}
.iv-marq span:nth-child(4n){background:var(--mint);border-color:var(--mint);color:var(--wine);}
@keyframes iv-slide{to{transform:translateX(-50%);}}

/* cream: before / after */
.iv-s1{position:relative;padding:112px 0;background:var(--sand);}
.iv-ba{position:relative;height:min(500px,70vh);min-height:460px;overflow:hidden;background:#fff;border:2.5px solid var(--wine);border-radius:30px;box-shadow:10px 10px 0 var(--wine);user-select:none;touch-action:pan-y;cursor:ew-resize;}
.iv-layer{position:absolute;inset:0;}
.iv-after{padding:66px 26px 26px;background:#fff;}
.iv-before{background:#EFE3C9;clip-path:inset(0 calc(100% - var(--x,50%)) 0 0);}
.iv-lab{position:absolute;top:18px;z-index:3;padding:6px 13px;border-radius:99px;font:700 .6rem var(--font-mono);letter-spacing:.1em;text-transform:uppercase;}
.iv-before .iv-lab{left:18px;background:var(--wine);color:var(--cream);}
.iv-after .iv-lab{right:18px;background:var(--basil);color:var(--cream);}
.iv-note{position:absolute;z-index:4;max-width:180px;padding:13px 16px;background:var(--butter);box-shadow:3px 5px 0 rgba(59,10,34,.22);font:700 .95rem var(--font-head);letter-spacing:-.02em;line-height:1.2;color:var(--wine);cursor:grab;touch-action:none;}
.iv-note.drag{cursor:grabbing;z-index:30;}
.iv-note.n1{left:3%;top:58px;rotate:-4deg;}
.iv-note.n2{left:34%;top:52px;rotate:3deg;background:var(--mint);}
.iv-note.n3{left:63%;top:66px;rotate:-2deg;background:#fff;}
.iv-sheet{position:absolute;left:26px;right:26px;top:158px;display:grid;grid-template-columns:repeat(4,1fr);background:#fff;border:1px solid rgba(59,10,34,.25);font:400 .7rem var(--font-mono);color:var(--wine-2);}
.iv-sheet span{padding:8px;border:1px solid rgba(59,10,34,.12);}
.iv-sheet .x{color:var(--ember);font-weight:700;text-decoration:line-through;}
.iv-scrawl{position:absolute;right:30px;bottom:20px;rotate:-3deg;font:700 1.6rem ${HAND};color:var(--wine-2);}
.iv-handle{position:absolute;top:0;bottom:0;left:var(--x,50%);z-index:6;width:4px;background:var(--wine);transform:translateX(-2px);}
.iv-handle::after{content:"⇄";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);display:grid;place-items:center;width:46px;height:46px;background:var(--butter);border:3px solid var(--wine);border-radius:50%;font:800 1rem var(--font-head);color:var(--wine);}
.iv-three{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:38px;}
.iv-three i{display:block;font:800 3rem/.9 var(--font-head);font-style:normal;letter-spacing:-.06em;color:var(--ember);}
.iv-three b{display:block;margin:8px 0 5px;font:800 1.2rem var(--font-head);letter-spacing:-.03em;color:var(--wine);}
.iv-three span{font-size:.9rem;line-height:1.55;color:var(--wine-2);}

/* butter: what's inside */
.iv-in{position:relative;padding:112px 0;background:var(--butter);border-radius:48px;overflow:hidden;}
.iv-grid{display:grid;grid-template-columns:1fr 1fr;gap:22px;}
.iv-jc-wrap{height:100%;}
.iv-jc{position:relative;display:flex;flex-direction:column;gap:14px;min-height:400px;height:100%;padding:28px;border:2.5px solid var(--wine);border-radius:30px;box-shadow:8px 8px 0 var(--wine);overflow:hidden;color:var(--wine);}
.iv-jc.c1{background:var(--cream);}.iv-jc.c2{background:var(--mint);}.iv-jc.c3{background:#fff;}.iv-jc.c4{background:var(--peri);}
.iv-tag{align-self:flex-start;padding:5px 12px;border-radius:99px;background:var(--wine);color:var(--cream);font:700 .58rem var(--font-mono);letter-spacing:.1em;text-transform:uppercase;}
.iv-num{position:absolute;right:22px;top:10px;font:800 5rem/1 var(--font-head);letter-spacing:-.07em;opacity:.12;}
.iv-jc h3{margin:0;max-width:16ch;font:800 clamp(1.6rem,2.4vw,2.1rem)/1 var(--font-head);letter-spacing:-.04em;}
.iv-jc p{max-width:42ch;margin:0;font-size:.92rem;line-height:1.55;}
.iv-act{align-self:flex-start;padding:11px 18px;border-radius:99px;background:var(--wine);color:var(--cream);font:700 .78rem var(--font-body);cursor:pointer;transition:transform .2s;}
.iv-act:hover{transform:translateY(-2px);}
.iv-bins{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;align-items:end;height:150px;margin-top:auto;}
.iv-bin{position:relative;height:100%;overflow:hidden;background:#fff;border:2px solid var(--wine);border-radius:14px;}
.iv-bin i{position:absolute;left:0;right:0;bottom:0;height:var(--h);background:var(--basil);transition:height .9s cubic-bezier(.65,0,.35,1);}
.iv-bin b{position:absolute;left:0;right:0;top:8px;z-index:1;text-align:center;font:700 .9rem var(--font-mono);color:var(--wine);}
.iv-bin span{position:absolute;left:0;right:0;bottom:6px;z-index:1;text-align:center;font:700 .54rem var(--font-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--cream);}
.iv-po{position:relative;margin-top:auto;padding:18px;background:var(--cream);border:1.5px dashed rgba(59,10,34,.45);border-radius:8px;font:400 .74rem var(--font-mono);}
.iv-po div{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px dotted rgba(59,10,34,.3);}
.iv-po div:last-of-type{border:0;}
.iv-stamp{position:absolute;right:12px;top:-16px;padding:3px 10px;background:#fff;border:3px solid var(--basil);border-radius:6px;color:var(--basil);font:800 1rem var(--font-head);letter-spacing:.06em;transform:rotate(-8deg) scale(2.3);opacity:0;transition:.45s cubic-bezier(.3,1.6,.5,1);}
.iv-po.done .iv-stamp{opacity:1;transform:rotate(-8deg) scale(1);}
.iv-gauge{margin-top:auto;}
.iv-gbar{position:relative;height:30px;overflow:hidden;background:rgba(59,10,34,.12);border:2.5px solid var(--wine);border-radius:99px;}
.iv-gbar i{position:absolute;left:0;top:0;bottom:0;width:var(--g,70%);background:var(--basil);transition:background .3s;}
.iv-gbar.low i{background:var(--ember);}
.iv-gbar u{position:absolute;top:-4px;bottom:-4px;left:20%;border-left:3px dashed var(--ember);}
.iv-gcap{display:flex;justify-content:space-between;margin-top:8px;font:400 .66rem var(--font-mono);}
.iv-gauge input{width:100%;margin-top:12px;accent-color:var(--wine);}
.iv-alert{align-self:flex-start;display:inline-flex;gap:8px;align-items:center;padding:8px 14px;background:var(--ember);color:var(--cream);border-radius:10px;font:700 .72rem var(--font-mono);opacity:0;transform:translateY(6px);transition:.4s;}
.iv-alert.on{opacity:1;transform:none;}
.iv-tape{height:190px;margin-top:auto;padding:12px 14px;overflow:hidden;background:#FFFDF6;border:1.5px solid rgba(59,10,34,.3);border-radius:10px;font:400 .7rem var(--font-mono);color:var(--wine-2);-webkit-mask:linear-gradient(180deg,#000 78%,transparent);mask:linear-gradient(180deg,#000 78%,transparent);}
.iv-tape div{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px dotted rgba(59,10,34,.25);animation:iv-drop .5s ease both;}
.iv-tape b{color:var(--basil);}.iv-tape b.out{color:#9A3412;}
@keyframes iv-drop{from{opacity:0;transform:translateY(-12px);}}

/* cream: month-end + start */
.iv-s2{position:relative;padding:112px 0;background:var(--sand);}
.iv-split{position:relative;display:grid;grid-template-columns:1fr 1fr;overflow:hidden;border:2.5px solid var(--wine);border-radius:34px;box-shadow:10px 10px 0 var(--wine);background:var(--cream);}
.iv-m-a{display:flex;flex-direction:column;justify-content:center;gap:12px;min-height:340px;padding:44px;background:var(--cream);}
.iv-m-b{display:flex;flex-direction:column;justify-content:center;gap:12px;padding:44px;background:var(--ember);color:var(--cream);clip-path:circle(0% at 0% 50%);transition:clip-path 1.1s cubic-bezier(.7,0,.2,1);}
.iv-split.on .iv-m-b{clip-path:circle(150% at 0% 50%);}
.iv-m-h{font:800 clamp(2.6rem,6vw,5rem)/.86 var(--font-head);letter-spacing:-.055em;color:var(--wine);}
.iv-m-h s{position:relative;display:inline-block;text-decoration:none;}
.iv-m-h s::after{content:"";position:absolute;left:-2%;right:-2%;top:54%;height:.09em;background:var(--ember);border-radius:99px;rotate:-2deg;transform-origin:left;transform:scaleX(0);transition:transform .7s .5s cubic-bezier(.7,0,.2,1);}
.iv-split.on .iv-m-h s::after{transform:scaleX(1);}
.iv-hand{font:700 1.8rem ${HAND};color:var(--wine-2);}
.iv-m-b h3{margin:0;font:800 clamp(1.8rem,3.2vw,2.8rem)/.92 var(--font-head);letter-spacing:-.045em;}
.iv-m-num{display:flex;align-items:flex-end;gap:14px;}
.iv-m-num b{font:800 clamp(6rem,14vw,11rem)/.78 var(--font-head);letter-spacing:-.08em;color:var(--butter);}
.iv-m-num span{padding-bottom:1em;font:700 .72rem var(--font-mono);letter-spacing:.12em;text-transform:uppercase;line-height:1.5;}

.iv-start{margin-top:120px;}
.iv-tags{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:20px;padding-top:26px;}
.iv-tags::before{content:"";position:absolute;left:5%;right:5%;top:26px;border-top:3px dashed rgba(59,10,34,.35);}
.iv-pt-wrap{height:100%;}
.iv-pt{position:relative;display:flex;flex-direction:column;height:100%;padding:56px 24px 24px;background:#fff;color:var(--wine);border:2.5px solid var(--wine);border-radius:26px;box-shadow:7px 7px 0 var(--wine);transition:transform .3s,background .3s,color .3s;}
.iv-pt:hover{transform:translateY(-8px) rotate(-1deg);background:var(--wine);color:var(--cream);}
.iv-pt:hover .n{color:var(--mint);}
.iv-hole{position:absolute;left:50%;top:16px;width:20px;height:20px;margin-left:-10px;background:var(--sand);border:2.5px solid var(--wine);border-radius:50%;}
.iv-pt .n{font:800 4rem/1 var(--font-head);letter-spacing:-.07em;color:var(--basil);transition:color .3s;}
.iv-pt h3{margin:10px 0 8px;font:800 1.35rem/1.05 var(--font-head);letter-spacing:-.03em;}
.iv-pt p{margin:0 0 22px;font-size:.92rem;line-height:1.6;opacity:.85;}
.iv-bc{height:36px;margin-top:auto;background:repeating-linear-gradient(90deg,currentColor 0 2px,transparent 2px 4px,currentColor 4px 7px,transparent 7px 9px,currentColor 9px 10px,transparent 10px 13px);}

/* blue: faq */
.iv-faq{position:relative;z-index:2;padding:112px 0;background:var(--peri);border-radius:48px;}
.iv-faq-grid{display:grid;grid-template-columns:.85fr 1.15fr;gap:60px;align-items:start;}
.iv-faq-stick{position:sticky;top:100px;}
.iv-faq-stick .iv-lede{margin-top:16px;max-width:30ch;color:var(--wine);}
.iv-faq-list{position:relative;}
.iv-faq details{margin-bottom:12px;background:var(--cream);border:2.5px solid var(--wine);border-radius:24px;box-shadow:5px 5px 0 var(--wine);}
.iv-faq details[open]{background:#fff;}
.iv-faq summary{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:18px 22px;cursor:pointer;list-style:none;font:800 1.15rem var(--font-head);letter-spacing:-.025em;color:var(--wine);}
.iv-faq summary::-webkit-details-marker{display:none;}
.iv-faq summary::after{content:"+";flex:none;display:grid;place-items:center;width:32px;height:32px;background:var(--butter);border:2px solid var(--wine);border-radius:50%;font:400 1.2rem/1 var(--font-mono);transition:transform .25s;}
.iv-faq details[open] summary::after{transform:rotate(45deg);}
.iv-faq details p{max-width:54ch;margin:0;padding:0 22px 20px;font-size:.94rem;line-height:1.7;color:var(--wine-2);}

/* orange: cta (tucks under the blue section, like Dishigen) */
.iv-cta{position:relative;z-index:1;margin-top:-48px;padding:150px 0 100px;overflow:hidden;background:var(--ember);color:var(--cream);text-align:center;}
.iv-sun{position:absolute;left:50%;bottom:-24vw;width:min(60vw,760px);height:min(60vw,760px);translate:-50% 0;border-radius:50%;background:var(--butter);}
.iv-cta-in{position:relative;display:flex;flex-direction:column;align-items:center;width:min(820px,calc(100% - 48px));margin:0 auto;}
.iv-cta-in .iv-eyebrow{justify-content:center;}
.iv-cta h2{max-width:12ch;margin:0;font-family:var(--font-head);font-weight:800;font-size:clamp(2.8rem,8vw,6.4rem);line-height:.9;letter-spacing:-.05em;color:var(--cream);}
.iv-cta h2 span{color:var(--wine);}
.iv-cta p{max-width:44ch;margin:20px 0 28px;line-height:1.55;color:#FFE2D8;}
.iv-cta-btn{padding:16px 38px;border:none;border-radius:99px;background:var(--wine);color:var(--cream);font:700 .95rem var(--font-body);cursor:pointer;transition:transform .2s ease,box-shadow .2s ease;}
.iv-cta-btn:hover{transform:translateY(-2px);box-shadow:0 10px 24px -6px rgba(59,10,34,.5);}
.iv-cta-mono{margin-top:22px;font:700 11px var(--font-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--wine);}

@media(max-width:899px){
  .iv-hero{padding-top:105px;}
  .iv-hero-grid,.iv-top,.iv-grid,.iv-split,.iv-faq-grid{grid-template-columns:1fr;}
  .iv-hero-grid{gap:44px;}
  .iv-panel-wrap{justify-self:stretch;}
  .iv-top .iv-lede{justify-self:start;}
  .iv-three,.iv-tags{grid-template-columns:1fr;}.iv-tags::before{display:none;}
  .iv-faq-stick{position:static;}.iv-faq-grid{gap:30px;}
  .iv-note.n1{left:3%;top:56px;}.iv-note.n2{left:42%;top:56px;}.iv-note.n3{left:20%;top:112px;}
  .iv-sheet{top:182px;left:14px;right:14px;font-size:.6rem;}.iv-sheet span{padding:6px 5px;}
  .iv-after{padding:64px 14px 20px;}.iv-tr{grid-template-columns:1.5fr .9fr 62px;}
  .iv-ba{min-height:520px;}.iv-band-lab{display:none;}
  .iv-m-a,.iv-m-b{padding:34px 26px;min-height:260px;}
  .iv-jc{min-height:380px;}
  .iv-stk.h-stk{right:12px;top:-62px;width:104px;height:104px;}.iv-stk.f-stk{right:10px;}
  .iv-start{margin-top:80px;}
}
@media(max-width:640px){.iv-wrap,.iv-hero-grid,.iv-band{width:calc(100% - 32px);}.iv-s1,.iv-in,.iv-s2,.iv-faq{padding:84px 0;}}
@media(prefers-reduced-motion:reduce){
  .iv-reveal,.iv-marq div,.iv-scan,.iv-live::before,.iv-tape div{animation:none !important;transition:none !important;opacity:1 !important;transform:none !important;}
  .iv-m-b{clip-path:none;transition:none;}.iv-m-h s::after{transform:none;transition:none;}
  .iv-bin i,.iv-pt,.iv-btn,.iv-cta-btn,.iv-act{transition:none !important;}
}
`;
