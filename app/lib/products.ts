import type { ProductKeySpec } from "../components/Brand";

/**
 * Eigensu's own products. Each one has its own key in the Eigensu keycap
 * family (see components/Brand.tsx); colours come from the brand kit plus
 * the two supporting colours (butter, basil).
 *
 * Copy for Inventory and Recruiter was written from the Nov 2026 meeting
 * notes — review it against what each product actually ships.
 */

export type Product = {
  slug: string;
  name: string;
  /** Short category line, e.g. "For restaurants". */
  audience: string;
  tagline: string;
  body: string;
  features: string[];
  key: ProductKeySpec;
  /** Section colour on the products page. */
  surface: string;
  /** Key base for that surface: "dark" = cream base (dark surfaces), "light" = warm-black base. */
  keyTone: "light" | "dark";
  onSurface: string;
  onSurfaceMuted: string;
  href?: string;
  hrefLabel?: string;
};

export const EIGENSU_KEY: ProductKeySpec = { face: "#5C7CF0", glyph: "e", ink: "#3B0A22" };
export const CUSTOM_KEY: ProductKeySpec = { face: "#3B0A22", glyph: "+", ink: "#FBF3E4" };

export const PRODUCTS: Product[] = [
  {
    slug: "dishigen",
    name: "Dishigen",
    audience: "For restaurants, salons, gyms, clinics and retail",
    tagline: "Every guest, outlet and conversation in one place.",
    body: "Dishigen brings customer data, segments, WhatsApp campaigns, replies and outlet analytics into one platform, so restaurants, salons, gyms, clinics and shops can bring regulars back without a marketing team.",
    features: [
      "Guest profiles and visit history",
      "WhatsApp campaigns, personalised per guest",
      "One inbox for replies and reviews",
      "Analytics across every outlet",
    ],
    key: { face: "#F0491F", glyph: "d", ink: "#FBF3E4", light: "#FFC53D" },
    surface: "#3B0A22",
    keyTone: "dark",
    onSurface: "#FBF3E4",
    onSurfaceMuted: "rgba(251,243,228,0.74)",
    href: "/dishigen",
    hrefLabel: "Explore Dishigen",
  },
  {
    slug: "inventory",
    name: "Inventory",
    audience: "For retail, F&B and warehouses",
    tagline: "The count on screen matches the count on the shelf.",
    body: "A web app for stock, purchases and movements across stores and warehouses. Every change is logged, low stock is flagged before it runs out, and month-end stops being a recount.",
    features: [
      "Live stock levels per location",
      "Purchase orders and supplier records",
      "Low-stock alerts before you run out",
      "A full movement history for audits",
    ],
    key: { face: "#0F4D2E", glyph: "i", ink: "#FBF3E4" },
    surface: "#FFFFFF",
    keyTone: "light",
    onSurface: "#3B0A22",
    onSurfaceMuted: "#5A1435",
    href: "/inventory",
    hrefLabel: "Explore Inventory",
  },
  {
    slug: "recruiter",
    name: "Recruiter",
    audience: "For hospitality recruitment teams",
    tagline: "From ad click to joining date, in one pipeline.",
    body: "Built for agencies that place hospitality and F&B staff: leads screened by telecallers, candidates matched to openings, clients approving in their own portal, and joining dates handled for you.",
    features: [
      "Lead screening with 24-hour clocks",
      "Candidates matched to openings by client",
      "A client portal for approvals and joining dates",
      "Automatic reminders and a recruiter leaderboard",
    ],
    key: { face: "#FFC53D", glyph: "r", ink: "#3B0A22" },
    surface: "#5C7CF0",
    keyTone: "light",
    onSurface: "#3B0A22",
    onSurfaceMuted: "rgba(59,10,34,0.78)",
    href: "/recruiter",
    hrefLabel: "Explore Recruiter",
  },
];
