import type { MetadataRoute } from "next";
import { POSTS } from "./lib/posts";
import { ROUTES, SITE_URL } from "./lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ROUTES.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    changeFrequency,
    priority,
  }));
  const articles = POSTS.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.iso,
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));
  return [...pages, ...articles];
}
