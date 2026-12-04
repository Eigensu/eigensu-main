import type { Metadata } from "next";
import ContactPage from "../pages/Contact";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Talk to Eigensu about a website, an internal tool or a product. Send a brief or book a call.",
  path: "/contact",
});

export default function Page() {
  return <ContactPage />;
}
