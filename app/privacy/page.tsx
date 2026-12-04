import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeHeroSection } from "../components/ThemeHero";
import { pageMetadata } from "../lib/seo";

// DRAFT: needs a legal review. TODO(owner): registered entity name and address,
// retention periods, grievance officer details if required.
const LAST_UPDATED = "4 December 2026";
const EMAIL = "contact@eigensu.in";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Privacy policy",
    description: "How Eigensu collects, uses and protects the details you share through this website.",
    path: "/privacy",
  }),
  // Kept out of search results until the draft has been reviewed.
  robots: { index: false, follow: true },
};

const HEAD = "var(--font-head), 'Bricolage Grotesque', sans-serif";
const MONO = "var(--font-mono), 'Space Mono', ui-monospace, monospace";

const SECTIONS: { heading: string; body: ReactNode }[] = [
  {
    heading: "Who we are",
    body: (
      <p>
        This website is run by Eigensu, based in Mumbai, India (&ldquo;Eigensu&rdquo;, &ldquo;we&rdquo;). Questions about this
        policy or your data can be sent to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
      </p>
    ),
  },
  {
    heading: "What we collect",
    body: (
      <>
        <p>
          When you send a request, book a call or apply for a job through this site, we collect what you enter: for example your
          name, email address, phone number, company, message, links you share and your answers to application questions,
          along with the time you sent it. Voice notes are stored only if you record and send one.
        </p>
        <p>We do not ask for payment details through this website.</p>
      </>
    ),
  },
  {
    heading: "How we use it",
    body: (
      <p>
        We use your details only to reply to you: to discuss the work you asked about, or to review your job application. We do
        not sell your details or add you to marketing lists without asking you first.
      </p>
    ),
  },
  {
    heading: "Who processes it for us",
    body: (
      <>
        <p>We use service providers that process data on our behalf:</p>
        <ul>
          <li>Vercel, which hosts this website and stores the requests and applications you send.</li>
          <li>Resend, which delivers those requests and applications to our inbox by email.</li>
          <li>Vercel Web Analytics and Speed Insights, which count page views and measure page speed without cookies.</li>
          <li>Google Tag Manager, Google Analytics and Microsoft Clarity, only if you accept analytics cookies.</li>
        </ul>
        <p>These providers may store data outside India.</p>
      </>
    ),
  },
  {
    heading: "Cookies and analytics",
    body: (
      <>
        <p>
          Vercel Web Analytics and Speed Insights run for every visit. They do not set cookies or record who you are; they tell us
          which pages are viewed, where visitors come from and how fast pages load.
        </p>
        <p>
          With your permission, we also use Google Analytics (through Google Tag Manager) and Microsoft Clarity to understand how
          visitors use the site, for example which buttons are clicked and where people get stuck. Clarity can record how you
          move through a page; it hides what you type into forms. These tools set cookies only after you choose
          &ldquo;Accept&rdquo; in the cookie banner. If you choose &ldquo;Reject&rdquo;, they are not loaded.
        </p>
        <p>
          We never send your name, email address, phone number or messages to analytics tools. You can change your choice at any
          time with &ldquo;Cookie settings&rdquo; at the bottom of every page.
        </p>
      </>
    ),
  },
  {
    heading: "How long we keep it",
    body: (
      <p>
        We keep requests for as long as we need to respond and to follow up on any resulting work. We keep job applications for
        as long as the hiring for that role is open, and then delete them unless you ask us to keep you in mind for future roles.
      </p>
    ),
  },
  {
    heading: "Your choices",
    body: (
      <p>
        You can ask us to show you, correct or delete the details you sent us, or withdraw your consent, by emailing{" "}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
      </p>
    ),
  },
  {
    heading: "Changes to this policy",
    body: <p>If we change this policy we will update this page and the date below.</p>,
  },
];

export default function PrivacyPage() {
  return (
    <div>
      <ThemeHeroSection background="var(--wine)" className="rounded-b-[48px] z-[2] !min-h-[52vh]">
        <div style={{ fontFamily: MONO, fontSize: "0.72rem", letterSpacing: "2px", textTransform: "uppercase", color: "var(--butter)", marginBottom: 16 }}>
          Legal // privacy
        </div>
        <h1 style={{ fontFamily: HEAD, fontWeight: 800, fontSize: "clamp(2.2rem,5vw,3.8rem)", lineHeight: 1.05, letterSpacing: "-0.03em", color: "var(--cream)", margin: "0 0 20px" }}>
          Privacy policy
        </h1>
        <p style={{ color: "rgba(251,243,228,0.8)", fontSize: "clamp(0.95rem,1.4vw,1.1rem)", maxWidth: "52ch", lineHeight: 1.7 }}>
          How we handle the details you share with us through this website. Last updated {LAST_UPDATED}.
        </p>
      </ThemeHeroSection>

      <section className="relative z-10 pt-[88px] pb-16 md:pb-24" style={{ background: "var(--bg)", borderRadius: "48px 48px 0 0", marginTop: -48 }}>
        <div className="legal w-full max-w-[760px] mx-auto px-5 sm:px-8">
          {SECTIONS.map((s) => (
            <section key={s.heading} style={{ marginBottom: 36 }}>
              <h2 style={{ fontFamily: HEAD, fontWeight: 700, fontSize: "1.35rem", color: "var(--text)", marginBottom: 12 }}>{s.heading}</h2>
              {s.body}
            </section>
          ))}
        </div>
      </section>

      <style>{`
        .legal p, .legal li { color: var(--text-muted); font-size: 0.98rem; line-height: 1.75; margin-bottom: 12px; }
        .legal ul { list-style: disc; padding-left: 22px; margin-bottom: 12px; }
        .legal a { color: var(--accent); text-decoration: underline; }
      `}</style>
    </div>
  );
}
