import type { Metadata } from "next";
import { pageMetadata } from "../lib/seo";
import Hero from "./sections/Hero";
import ProblemSection from "./sections/ProblemSection";
import ModulesSection from "./sections/ModulesSection";
import ActionSection from "./sections/ActionSection";
import CampaignsSection from "./sections/CampaignsSection";
import CampaignsChartSection from "./sections/CampaignsChartSection";
import CtaSection from "./sections/CtaSection";

export const metadata: Metadata = pageMetadata({
  title: "Dishigen — WhatsApp campaigns for restaurants, salons, gyms and clinics",
  description: "Dishigen brings customer data, segments, WhatsApp campaigns, replies and outlet analytics into one platform, so restaurants, salons, gyms, clinics and shops can bring regulars back without a marketing team.",
  path: "/dishigen",
});

export default function DishigenPage() {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Hero />
      <ProblemSection />
      <ModulesSection />
      <ActionSection />
      <CampaignsSection />
      <CampaignsChartSection />
      <CtaSection />
    </div>
  );
}
