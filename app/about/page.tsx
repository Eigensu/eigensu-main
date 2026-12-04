import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ABOUT_PAGE_LIVE } from "../lib/features";
import AboutPage from "../pages/About";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: "Eigensu is a Mumbai software studio that builds websites, internal tools and products for operations teams.",
  path: "/about",
});

export default function Page() {
  // Hidden for now; flip ABOUT_PAGE_LIVE in app/lib/features.ts to bring it back.
  if (!ABOUT_PAGE_LIVE) notFound();
  return <AboutPage />;
}
