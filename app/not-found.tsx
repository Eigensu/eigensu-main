import type { Metadata } from "next";
import Link from "next/link";
import { ThemeHeroSection } from "./components/ThemeHero";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

const HEAD = "var(--font-head), 'Bricolage Grotesque', sans-serif";
const BODY = "var(--font-body), 'Instrument Sans', sans-serif";
const MONO = "var(--font-mono), 'Space Mono', ui-monospace, monospace";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/products", label: "Products" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

export default function NotFound() {
  return (
    <ThemeHeroSection background="var(--wine)" align="center" className="rounded-b-[48px]">
      <div style={{ fontFamily: MONO, fontSize: "0.72rem", letterSpacing: "2px", textTransform: "uppercase", color: "var(--butter)", marginBottom: 18 }}>
        Error // 404
      </div>
      <h1 style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "clamp(2.4rem,6vw,4.6rem)", lineHeight: 1.02, letterSpacing: "-0.03em", color: "var(--cream)", maxWidth: "16ch", margin: "0 0 18px" }}>
        This page isn&apos;t <span style={{ color: "var(--accent)" }}>here</span>.
      </h1>
      <p style={{ color: "rgba(251,243,228,0.8)", fontSize: "clamp(0.95rem,1.4vw,1.1rem)", maxWidth: "46ch", lineHeight: 1.7, marginBottom: 28 }}>
        The link may be old or mistyped. Try one of these instead.
      </p>
      <nav aria-label="Main pages" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {LINKS.map((l, i) => (
          <Link
            key={l.href}
            href={l.href}
            style={{
              fontFamily: BODY, fontWeight: 600, fontSize: "0.9rem", padding: "11px 18px", borderRadius: 100, textDecoration: "none",
              background: i === 0 ? "var(--accent)" : "transparent",
              color: i === 0 ? "var(--on-accent)" : "var(--cream)",
              border: i === 0 ? "1px solid var(--accent)" : "1px solid rgba(251,243,228,0.35)",
            }}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </ThemeHeroSection>
  );
}
