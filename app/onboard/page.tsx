import type { Metadata } from "next";
import OnboardPage from "../pages/Onboard";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Start a project",
  description: "Tell Eigensu about your project and we will come back with a plan, a timeline and a quote.",
  path: "/onboard",
});

export default function Page() {
  return <OnboardPage />;
}
