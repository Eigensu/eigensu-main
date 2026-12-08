import Link from "next/link";
import ContentPage from "../components/content/ContentPage";
import JsonLd from "../components/content/JsonLd";
import Related from "../components/content/Related";
import { pageMetadata } from "../lib/metadata";
import { SITE_URL } from "../lib/seo";
import { absoluteUrl } from "../lib/site";

/**
 * Landing page for "custom software development company in Mumbai" and
 * nearby searches. Facts here are the ones the owner confirmed (founded mid
 * 2025, 30+ projects and clients, client cities); no prices, no invented results.
 */

const UPDATED = "2026-12-08";
const PATH = "/custom-software-development";
const TITLE = "Custom software development company in Mumbai";
const DESCRIPTION =
  "Eigensu is a custom software development company in Mumbai. We build internal tools, CRMs, portals, inventory and recruitment systems around how your team works.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const BUILDS = [
  { heading: "Internal tools and dashboards", body: "Admin consoles, approval flows and reporting dashboards that replace the spreadsheets and WhatsApp groups your team runs on today." },
  { heading: "CRMs and client portals", body: "A customer or client record shaped around your sales and service steps, with a portal where clients log in, upload and track their work." },
  { heading: "Inventory and operations systems", body: "Stock, purchases, locations and orders in one place, imported from your existing sheets and kept in sync with the tools you already use." },
  { heading: "Recruitment and HR software", body: "Pipelines for openings, candidates and hiring stages, like the platform we built for Binge Consulting." },
  { heading: "Automations and integrations", body: "Connect your CRM, accounts, WhatsApp, email and forms so data moves on its own: sync, route, reconcile and notify." },
  { heading: "Web apps and MVPs", body: "A first version of a new product, built to go live with real users and grow, not a throwaway prototype." },
];

const WORK = [
  { name: "Recruiter for Binge Consulting", body: "A recruitment pipeline for a staffing consultancy, live at binge.eigensu.in. It grew into our Recruiter product.", href: "/projects" },
  { name: "SM Inventory", body: "One of our first projects: an inventory system for tracking stock, purchases and locations.", href: "/products" },
  { name: "Pill Clarity (in build)", body: "Medication ingredient screening on public FDA drug-label data, with a web app and a mobile app.", href: "/projects" },
  { name: "Dishigen", body: "Our own WhatsApp marketing and guest CRM software for restaurants, salons, gyms, clinics and retail.", href: "/dishigen" },
];

const STEPS = [
  { title: "Map", body: "We sit with your team and write down the workflow as it actually runs today, including the workarounds." },
  { title: "Scope", body: "You get a fixed proposal: what we will build, the timeline and the outcome it should deliver." },
  { title: "Build", body: "You see working software every week, not status decks, and can change course early." },
  { title: "Handover", body: "The system goes live documented and monitored. It is yours, with support from us if you want it." },
];

const FAQ = [
  {
    q: "How much does custom software development cost?",
    a: "It depends on what the software has to do, how many people use it and what it connects to. After a short scoping call we send a fixed proposal, so you know the full cost before any work starts.",
  },
  {
    q: "How long does it take to build custom software?",
    a: "The timeline is set in the proposal and depends on scope. A focused internal tool is much quicker than a full platform, and either way you see working software every week from the start.",
  },
  {
    q: "Do you only work with companies in Mumbai?",
    a: "No. We are based in Mumbai and also work with clients in Bangalore, Surat, Jabalpur and the United States. Most of the work runs over calls and shared demos.",
  },
  {
    q: "Should we build custom software or buy an off-the-shelf tool?",
    a: "Buy when a standard tool fits how you work. Build when your process is what sets you apart, when you are paying for several tools that do not talk to each other, or when your team spends hours on manual copying between systems.",
  },
  {
    q: "Who owns the code and the data?",
    a: "You do. We hand over the system with its documentation, and your data stays in accounts you control.",
  },
  {
    q: "Can you take over or improve software we already have?",
    a: "Yes. We can review an existing system, fix what is breaking, connect it to your other tools or rebuild the parts that hold the team back.",
  },
];

const SERVICE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${SITE_URL}${PATH}#service`,
      name: "Custom software development",
      serviceType: "Custom software development",
      description: DESCRIPTION,
      url: absoluteUrl(PATH),
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: [
        { "@type": "City", name: "Mumbai" },
        { "@type": "Country", name: "India" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Custom software we build",
        itemListElement: BUILDS.map((b) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: b.heading, description: b.body } })),
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}${PATH}#faq`,
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

export default function CustomSoftwarePage() {
  return (
    <ContentPage
      crumbs={[{ name: "Services", path: "/services" }, { name: "Custom software development", path: PATH }]}
      eyebrow="Eigensu // custom software"
      title={TITLE}
      intro={
        <>
          Eigensu is a custom software development company in Mumbai. We build the internal tools, CRMs, portals and automations your
          team needs, shaped around how you actually work, and hand them over running. Since mid 2025 we have delivered 30+ projects for
          30+ clients across India and the US.
        </>
      }
      updated={UPDATED}
    >
      <JsonLd data={SERVICE_JSON_LD} />

      <section id="what-we-build">
        <h2>Custom software we build</h2>
        <div className="card-grid">
          {BUILDS.map((b) => (
            <div className="card" key={b.heading}>
              <h3>{b.heading}</h3>
              <p>{b.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="why">
        <h2>Why teams choose custom software over another subscription</h2>
        <ul className="bullets">
          <li><strong>It fits the process you have.</strong> Off-the-shelf tools make your team work their way. Custom software follows your steps, names and approvals.</li>
          <li><strong>One system instead of five.</strong> We connect the tools you keep and replace the ones that only exist to copy data between others.</li>
          <li><strong>You own it.</strong> No per-seat licence that grows with every hire, and no feature you depend on disappearing in an update.</li>
          <li><strong>Boring in production.</strong> We build for the day after launch: monitored, documented and easy for the next developer to pick up.</li>
        </ul>
      </section>

      <section id="work">
        <h2>Software we have built</h2>
        <div className="card-grid">
          {WORK.map((w) => (
            <div className="card" key={w.name}>
              <h3><Link href={w.href}>{w.name}</Link></h3>
              <p>{w.body}</p>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 14 }}>
          See the full <Link href="/projects">custom work catalog</Link>, or our own <Link href="/products">products</Link> built from client work.
        </p>
      </section>

      <section id="process">
        <h2>How a custom software project runs</h2>
        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.title}><strong>{s.title}.</strong> {s.body}</li>
          ))}
        </ol>
        <p>We build with modern web tools such as Next.js, TypeScript and FastAPI, and choose the stack per project so it is easy to run and hand over.</p>
      </section>

      <section id="faq">
        <h2>Questions about custom software development</h2>
        {FAQ.map((f) => (
          <div key={f.q} style={{ marginBottom: 18 }}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}
      </section>

      <section className="cta-panel" aria-label="Start a project">
        <h2>Tell us what you need built</h2>
        <p>Type it or send a voice note. We reply with questions or a time to talk, then a fixed proposal.</p>
        <div className="cta-row">
          <Link className="cta-btn cta-primary" href="/contact#request">Start a project</Link>
          <Link className="cta-btn cta-ghost" href="/services">See all services</Link>
        </div>
      </section>

      <Related
        links={[
          { href: "/services", label: "All Eigensu services", description: "Websites, Wix and Shopify care, brand work and product setups." },
          { href: "/projects", label: "Custom work catalog", description: "Client sites, internal tools and platforms we have built." },
          { href: "/products", label: "Products: Dishigen, Inventory and Recruiter", description: "Software we run ourselves, set up for your business." },
        ]}
      />
    </ContentPage>
  );
}
