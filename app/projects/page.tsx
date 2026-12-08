import type { Metadata } from "next";
import ProjectsPage from "../pages/Projects";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Custom work",
  description: "Custom websites and software Eigensu has built and runs for clients: sites, internal tools and platforms, with the outcomes they delivered.",
  path: "/projects",
});

export default function Page() {
  return <ProjectsPage />;
}
