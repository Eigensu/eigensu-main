import type { Metadata } from "next";
import ProjectsPage from "../pages/Projects";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description: "Systems and websites Eigensu has built and runs for clients, with the outcomes they delivered.",
  path: "/projects",
});

export default function Page() {
  return <ProjectsPage />;
}
