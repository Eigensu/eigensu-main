import { sendGTMEvent } from "@next/third-parties/google";
import { track as vercelTrack } from "@vercel/analytics";
import { readConsent } from "./consent";

/**
 * Analytics on this site:
 *   - Vercel Web Analytics + Speed Insights: always on, cookieless (layout.tsx).
 *   - Google Tag Manager (GA4 is configured inside the container) and
 *     Microsoft Clarity: production builds only, only when their ID is set,
 *     and only after the visitor accepts the cookie banner.
 *
 * Env (public, set in Vercel for Production):
 *   NEXT_PUBLIC_GTM_ID      e.g. GTM-XXXXXXX
 *   NEXT_PUBLIC_CLARITY_ID  the project ID from clarity.microsoft.com → Settings → Overview
 */
const PROD = process.env.NODE_ENV === "production";
export const GTM_ID = PROD ? process.env.NEXT_PUBLIC_GTM_ID || "" : "";
export const CLARITY_ID = PROD ? process.env.NEXT_PUBLIC_CLARITY_ID || "" : "";
/** True when at least one tool needs the visitor's consent, so the banner is shown. */
export const NEEDS_CONSENT = Boolean(GTM_ID || CLARITY_ID);

export type CtaLocation = "hero" | "nav" | "footer" | "footer_cta" | "contact" | "drawer" | "products" | "careers" | "pricing" | "calculator";
export type FormName = "drawer" | "contact" | "request" | "careers";

/**
 * Every event and the only parameters it may carry. `page_path` is added automatically.
 * No names, emails, phone numbers or free text may ever be sent.
 */
export type AnalyticsEvents = {
  generate_lead: { form_name: FormName };
  job_application: { form_name: "careers"; role: string };
  demo_click: { cta_location: CtaLocation };
  whatsapp_click: { cta_location: CtaLocation };
  pricing_view: { cta_location?: CtaLocation };
  calculator_used: { cta_location?: CtaLocation };
};

const ALLOWED_KEYS = new Set(["page_path", "cta_location", "form_name", "role"]);
// Short lower-case identifiers or URL paths only: no spaces, "@", dots or upper case.
const SAFE_VALUE = /^[a-z0-9_/\-]{1,80}$/;
// Long digit runs look like phone numbers; drop them.
const DIGIT_RUN = /\d{7,}/;

/** Removes anything outside the allow-list, so no personal data can reach an analytics tool. */
export function sanitizeParams(params: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (ALLOWED_KEYS.has(key) && typeof value === "string" && SAFE_VALUE.test(value) && !DIGIT_RUN.test(value)) out[key] = value;
  }
  return out;
}

/**
 * Records a conversion event. Vercel (cookieless) always gets it; Tag Manager
 * gets it only when it is loaded and the visitor accepted.
 */
export function track<E extends keyof AnalyticsEvents>(event: E, params: AnalyticsEvents[E]) {
  if (typeof window === "undefined") return;
  const clean = sanitizeParams({ ...params, page_path: window.location.pathname });
  try {
    vercelTrack(event, clean);
  } catch {
    /* analytics must never break the page */
  }
  if (GTM_ID && readConsent() === "granted") sendGTMEvent({ event, ...clean });
}
