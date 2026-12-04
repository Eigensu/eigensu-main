import type { Metadata } from "next";
import { ABOUT_PAGE_LIVE } from "./features";

export const SITE_URL = "https://eigensu.in";
export const SITE_NAME = "Eigensu";

/** Pages listed in sitemap.xml. Blog articles are added from app/lib/posts.ts.
 *  /privacy is left out while it is a noindexed draft. */
export const ROUTES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" },
  { path: "/products", priority: 0.9, changeFrequency: "monthly" },
  { path: "/dishigen", priority: 0.8, changeFrequency: "monthly" },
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
