import type { MetadataRoute } from "next";
import { SITE_URL } from "./lib/seo";

/**
 * Crawler access. Everything except /api/ and /admin is open. The named groups
 * make the policy explicit per crawler; a crawler that matches a named group
 * uses only that group, so each group repeats the disallow list.
 *
 * Search engines: Googlebot, Bingbot (Bingbot also feeds Microsoft Copilot).
 * AI search and user-requested fetches (needed to appear in AI answers):
 *   OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User.
 * AI training crawlers (owner decision, 14 October 2026: allow):
 *   GPTBot, Google-Extended, CCBot, ClaudeBot.
 */
const SEARCH_ENGINES = ["Googlebot", "Bingbot"];
const AI_SEARCH = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User"];
const AI_TRAINING_ALLOWED = ["GPTBot", "Google-Extended", "CCBot", "ClaudeBot"];
const DISALLOW = ["/api/", "/admin"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: SEARCH_ENGINES, allow: "/", disallow: DISALLOW },
      { userAgent: AI_SEARCH, allow: "/", disallow: DISALLOW },
      { userAgent: AI_TRAINING_ALLOWED, allow: "/", disallow: DISALLOW },
      { userAgent: "*", allow: "/", disallow: DISALLOW },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
