import type { Metadata } from "next";
import AboutPage from "../pages/About";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: "Eigensu is a Mumbai software studio that builds websites, internal tools and products for operations teams.",
  path: "/about",
});

export default function Page() {
  return <AboutPage />;
}
