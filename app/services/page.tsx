import type { Metadata } from "next";
import ServicesPage from "../pages/Services";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Services: custom software and websites in Mumbai",
  description: "Eigensu services from Mumbai: custom software development, website creation, Wix and Shopify maintenance, website revamps, brand and logo design.",
  path: "/services",
});

export default function Page() {
  return <ServicesPage />;
}
