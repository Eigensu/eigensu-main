import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { isAdminAuthorized } from "../lib/adminAuth";
import { loadApplications, loadRequests, type Loaded } from "../lib/adminData";
import { QUESTIONS, roleLabel, type Application } from "../lib/careers";
import type { StoredRequest } from "../lib/requests";

/**
 * /admin: private inbox for job applications and custom requests, read from
 * the private Blob store. Not linked anywhere, never indexed, and behind
 * HTTP Basic auth (proxy.ts + app/lib/adminAuth.ts).
 */

export const metadata: Metadata = {
  title: { absolute: "Admin | Eigensu" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

type Tab = "applications" | "requests";

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

function when(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : `${dateFmt.format(d)} IST`;
}

function safeHref(url: string) {
  return /^https?:\/\//i.test(url) ? url : undefined;
}

function duration(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

async function safely<T>(fn: () => Promise<Loaded<T>>): Promise<Loaded<T> & { error?: string }> {
  try {
    return await fn();
  } catch (error) {
    console.error("[admin] could not read from Blob", error);
    return { records: [], total: 0, failed: 0, error: "Couldn't read from Blob storage. Check BLOB_READ_WRITE_TOKEN." };
  }
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  // proxy.ts already asked for the password; check again here so the data is
  // never rendered without it.
  if (!isAdminAuthorized((await headers()).get("authorization"))) notFound();

  const { tab: tabParam } = await searchParams;
  const tab: Tab = tabParam === "requests" ? "requests" : "applications";
  const [applications, requests] = await Promise.all([safely(loadApplications), safely(loadRequests)]);
  const current = tab === "applications" ? applications : requests;

  return (
    <div className="adm">
      <style>{CSS}</style>
      <header className="adm-head">
        <div>
          <p className="adm-eyebrow">Eigensu · Private</p>
          <h1>Inbox</h1>
        </div>
        <p className="adm-note">Newest first. Times in IST.</p>
      </header>

      <nav className="adm-tabs" aria-label="Inbox sections">
        <a href="/admin" aria-current={tab === "applications" ? "page" : undefined}>
          Job applications <span>{applications.total}</span>
        </a>
        <a href="/admin?tab=requests" aria-current={tab === "requests" ? "page" : undefined}>
          Custom requests <span>{requests.total}</span>
        </a>
      </nav>

      {current.error && <p className="adm-alert">{current.error}</p>}
      {current.failed > 0 && <p className="adm-alert">{current.failed} record(s) couldn&apos;t be read and are not shown.</p>}
      {current.total > current.records.length + current.failed && (
        <p className="adm-alert">Showing the newest {current.records.length} of {current.total}.</p>
      )}

      {tab === "applications" ? (
        <ApplicationList items={applications.records} />
      ) : (
        <RequestList items={requests.records} />
      )}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="adm-empty">{children}</p>;
}

function ApplicationList({ items }: { items: Application[] }) {
  if (!items.length) return <Empty>No applications yet. They appear here as soon as someone applies on /careers.</Empty>;
  return (
    <ul className="adm-list">
      {items.map((a) => (
        <li key={a.id}>
          <details>
            <summary>
              <span className="adm-name">{a.name}</span>
              <span className="adm-pill">{roleLabel(a.role)}</span>
              <span className="adm-meta">{a.logistics?.hours}</span>
              <span className="adm-meta">Start: {a.logistics?.start}</span>
              <time className="adm-date" dateTime={a.receivedAt}>{when(a.receivedAt)}</time>
            </summary>
            <div className="adm-body">
              <dl className="adm-grid">
                <dt>Email</dt>
                <dd><a href={`mailto:${a.email}`}>{a.email}</a></dd>
                <dt>Phone</dt>
                <dd><a href={`tel:${a.phone.replace(/[^\d+]/g, "")}`}>{a.phone}</a></dd>
                <dt>Education</dt>
                <dd>{a.education}, {a.graduationYear}</dd>
                <dt>Six months</dt>
                <dd>{a.logistics?.sixMonths}</dd>
                <dt>Skills</dt>
                <dd>
                  Next.js {a.skills?.nextjs}/5 · FastAPI {a.skills?.fastapi}/5 · TypeScript {a.skills?.typescript}
                  {a.skills?.aiTools?.length ? ` · AI tools: ${a.skills.aiTools.join(", ")}` : ""}
                </dd>
              </dl>

              <div className="adm-links">
                {(
                  [
                    ["Resume", a.links?.resume],
                    ["GitHub", a.links?.github],
                    ["LinkedIn", a.links?.linkedin],
                    ["Portfolio", a.links?.portfolio],
                  ] as const
                ).map(([label, url]) =>
                  url && safeHref(url) ? (
                    <a key={label} href={safeHref(url)} target="_blank" rel="noopener noreferrer nofollow">
                      {label} ↗
                    </a>
                  ) : null,
                )}
              </div>

              {QUESTIONS.map((q) =>
                a.answers?.[q.key] ? (
                  <section key={q.key} className="adm-answer">
                    <h3>{q.label}</h3>
                    <p>{a.answers[q.key]}</p>
                  </section>
                ) : null,
              )}
              <p className="adm-id">ID {a.id}</p>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

function RequestList({ items }: { items: StoredRequest[] }) {
  if (!items.length) return <Empty>No custom requests yet. They appear here when someone sends the request form on /products or /contact.</Empty>;
  return (
    <ul className="adm-list">
      {items.map((r) => (
        <li key={r.id}>
          <details>
            <summary>
              <span className="adm-name">{r.contact?.name}</span>
              <span className="adm-pill">{r.kind}</span>
              {r.contact?.company && <span className="adm-meta">{r.contact.company}</span>}
              {r.voiceNote && <span className="adm-meta">Voice note {duration(r.voiceNote.seconds)}</span>}
              <time className="adm-date" dateTime={r.receivedAt}>{when(r.receivedAt)}</time>
            </summary>
            <div className="adm-body">
              <dl className="adm-grid">
                <dt>Email</dt>
                <dd><a href={`mailto:${r.contact?.email}`}>{r.contact?.email}</a></dd>
                {r.contact?.company && (
                  <>
                    <dt>Company</dt>
                    <dd>{r.contact.company}</dd>
                  </>
                )}
                <dt>Brief type</dt>
                <dd>{r.refined ? "Refined with AI" : "As typed"}</dd>
              </dl>
              {r.brief && (
                <section className="adm-answer">
                  <h3>Brief</h3>
                  <p>{r.brief}</p>
                </section>
              )}
              {r.voiceNote && (
                <section className="adm-answer">
                  <h3>Voice note · {duration(r.voiceNote.seconds)}</h3>
                  <audio controls preload="none" src={`/admin/file?path=${encodeURIComponent(r.voiceNote.pathname)}`} />
                  <p>
                    <a href={`/admin/file?path=${encodeURIComponent(r.voiceNote.pathname)}`} download>
                      Download voice note
                    </a>
                  </p>
                </section>
              )}
              <p className="adm-id">ID {r.id}</p>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

const CSS = `
.adm { max-width: 1040px; margin: 0 auto; padding: 48px 24px 96px; color: #3B0A22; font-family: var(--font-body), system-ui, sans-serif; }
.adm a { color: #3B0A22; }
.adm-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; margin-bottom: 28px; }
.adm-head h1 { font-family: var(--font-head), sans-serif; font-weight: 800; font-size: 48px; line-height: 1; margin: 6px 0 0; letter-spacing: -0.02em; }
.adm-eyebrow { font-family: var(--font-mono), monospace; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #F0491F; margin: 0; }
.adm-note { margin: 0; color: #765C67; font-size: 14px; }
.adm-tabs { display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; }
.adm-tabs a { text-decoration: none; padding: 10px 18px; border-radius: 999px; border: 1px solid rgba(59,10,34,0.2); font-weight: 600; font-size: 15px; background: #fff; }
.adm-tabs a span { margin-left: 6px; font-family: var(--font-mono), monospace; font-size: 13px; color: #765C67; }
.adm-tabs a[aria-current="page"] { background: #3B0A22; color: #FBF3E4; border-color: #3B0A22; }
.adm-tabs a[aria-current="page"] span { color: #FFC53D; }
.adm-alert { background: #FFF4D6; border: 1px solid #FFC53D; border-radius: 14px; padding: 10px 14px; font-size: 14px; margin: 0 0 12px; }
.adm-empty { background: #fff; border: 1px dashed rgba(59,10,34,0.25); border-radius: 20px; padding: 40px 24px; text-align: center; color: #765C67; }
.adm-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; }
.adm-list details { background: #fff; border: 1px solid rgba(59,10,34,0.14); border-radius: 20px; overflow: hidden; }
.adm-list details[open] { border-color: rgba(59,10,34,0.32); }
.adm-list summary { cursor: pointer; list-style: none; display: flex; align-items: center; gap: 10px 14px; flex-wrap: wrap; padding: 16px 20px; }
.adm-list summary::-webkit-details-marker { display: none; }
.adm-list summary::before { content: "+"; font-family: var(--font-mono), monospace; color: #F0491F; width: 12px; }
.adm-list details[open] summary::before { content: "–"; }
.adm-list summary:hover { background: #FBF3E4; }
.adm-name { font-family: var(--font-head), sans-serif; font-weight: 700; font-size: 18px; }
.adm-pill { background: #FBF3E4; border: 1px solid rgba(59,10,34,0.16); border-radius: 999px; padding: 3px 10px; font-size: 13px; font-weight: 600; }
.adm-meta { font-size: 13px; color: #765C67; }
.adm-date { margin-left: auto; font-family: var(--font-mono), monospace; font-size: 12px; color: #765C67; }
.adm-body { padding: 4px 20px 20px 46px; border-top: 1px solid rgba(59,10,34,0.1); }
.adm-grid { display: grid; grid-template-columns: 130px 1fr; gap: 8px 16px; margin: 16px 0; font-size: 15px; }
.adm-grid dt { font-family: var(--font-mono), monospace; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #765C67; padding-top: 2px; }
.adm-grid dd { margin: 0; }
.adm-links { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.adm-links a { text-decoration: none; background: #3B0A22; color: #FBF3E4; padding: 7px 14px; border-radius: 999px; font-size: 14px; font-weight: 600; }
.adm-links a:hover { background: #F0491F; color: #fff; }
.adm-answer { margin-top: 16px; }
.adm-answer h3 { font-family: var(--font-mono), monospace; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #F0491F; margin: 0 0 6px; font-weight: 700; }
.adm-answer p { margin: 0; white-space: pre-wrap; line-height: 1.55; font-size: 15px; }
.adm-answer audio { width: 100%; max-width: 420px; margin-bottom: 6px; }
.adm-id { margin: 18px 0 0; font-family: var(--font-mono), monospace; font-size: 11px; color: #8D707B; }
@media (max-width: 640px) {
  .adm-head h1 { font-size: 36px; }
  .adm-date { margin-left: 0; width: 100%; }
  .adm-body { padding-left: 20px; }
  .adm-grid { grid-template-columns: 1fr; gap: 2px; }
  .adm-grid dd { margin-bottom: 8px; }
}
`;
