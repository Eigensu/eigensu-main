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
  title: "DishPatch — WhatsApp campaigns for restaurants",
  description: "DishPatch brings guest data, segments, WhatsApp campaigns, replies and outlet analytics into one platform, so a restaurant can bring regulars back without a marketing team.",
  path: "/dispatch",
});

export default function DispatchPage() {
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
