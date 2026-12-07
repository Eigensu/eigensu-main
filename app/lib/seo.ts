import type { Metadata } from "next";
import { ABOUT_PAGE_LIVE } from "./features";
import { INDUSTRIES } from "../content/industries";
import { GUIDES } from "../content/guides";
import { COMPETITORS } from "../content/competitors";

type Route = { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" };

export const SITE_URL = "https://eigensu.in";
export const SITE_NAME = "Eigensu";

/** Pages listed in sitemap.xml. Blog articles are added from app/lib/posts.ts.
 *  Legal pages (/privacy, /terms, /refunds, /cookies) are left out while they are
 *  noindexed drafts, and guides or comparisons in "review" status until published. */
export const ROUTES: Route[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" },
  { path: "/products", priority: 0.9, changeFrequency: "monthly" },
  { path: "/dishigen", priority: 0.8, changeFrequency: "monthly" },
  { path: "/inventory", priority: 0.7, changeFrequency: "monthly" },
  { path: "/recruiter", priority: 0.7, changeFrequency: "monthly" },
  { path: "/pricing", priority: 0.8, changeFrequency: "monthly" },
  { path: "/whatsapp-cost-calculator", priority: 0.7, changeFrequency: "monthly" },
  ...INDUSTRIES.map((i): Route => ({ path: `/for/${i.slug}`, priority: 0.7, changeFrequency: "monthly" })),
  { path: "/templates", priority: 0.6, changeFrequency: "monthly" },
  { path: "/guides", priority: 0.6, changeFrequency: "monthly" },
  ...GUIDES.filter((g) => g.status === "published").map((g): Route => ({ path: `/guides/${g.slug}`, priority: 0.6, changeFrequency: "monthly" })),
  ...COMPETITORS.filter((c) => c.status === "published").map((c): Route => ({ path: `/compare/${c.slug}`, priority: 0.5, changeFrequency: "monthly" })),
  { path: "/projects", priority: 0.8, changeFrequency: "monthly" },
  ...(ABOUT_PAGE_LIVE ? [{ path: "/about", priority: 0.7, changeFrequency: "monthly" as const }] : []),
  { path: "/process", priority: 0.6, changeFrequency: "monthly" },
  { path: "/careers", priority: 0.7, changeFrequency: "weekly" },
  { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.8, changeFrequency: "yearly" },
  { path: "/status", priority: 0.3, changeFrequency: "weekly" },
];

/** The share card (app/opengraph-image.png). A page that sets its own
 *  openGraph replaces the inherited one, so it has to name the image again. */
export const SHARE_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "Eigensu — boring in production." };

/** Title, description, canonical URL and share tags for one page. */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE_NAME, type: "website", locale: "en_IN", images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE.url] },
  };
}
