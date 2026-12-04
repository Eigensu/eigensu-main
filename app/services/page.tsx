import type { Metadata } from "next";
import ServicesPage from "../pages/Services";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Services",
  description: "Website creation, Wix and Shopify upkeep, custom software, revamps and brand work from Eigensu.",
  path: "/services",
});

export default function Page() {
  return <ServicesPage />;
}
