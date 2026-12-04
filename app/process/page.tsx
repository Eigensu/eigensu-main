import type { Metadata } from "next";
import ProcessPage from "../pages/Process";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "How we work",
  description: "How Eigensu runs a project, from the first call to launch and the upkeep after it.",
  path: "/process",
});

export default function Page() {
  return <ProcessPage />;
}
