import type { Metadata } from "next";
import BlogPage from "../pages/Blog";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description: "Notes from Eigensu on building internal tools, automating operations and running software for small teams.",
  path: "/blog",
});

export default function Page() {
  return <BlogPage />;
}
