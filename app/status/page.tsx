import type { Metadata } from "next";
import StatusPage from "../pages/Status";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Status",
  description: "Live status of Eigensu products and the client sites we run.",
  path: "/status",
});

export default function Page() {
  return <StatusPage />;
}
