import type { Metadata } from "next";
import CareersPage from "../pages/Careers";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Careers",
  description: "Join Eigensu: open roles for engineers and designers who build websites, internal tools and AI-assisted products.",
  path: "/careers",
});

export default function Page() {
  return <CareersPage />;
}
