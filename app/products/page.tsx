import type { Metadata } from "next";
import ProductsPage from "../pages/Products";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Products: Dishigen, Inventory and Recruiter",
  description: "Dishigen, Inventory and Recruiter: software Eigensu builds and runs, plus custom products and services built around your process.",
  path: "/products",
});

export default function Page() {
  return <ProductsPage />;
}
