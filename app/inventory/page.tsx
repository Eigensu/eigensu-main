import type { Metadata } from "next";
import InventoryPage from "./InventoryPage";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Inventory — stock, purchases and movements across stores and warehouses",
  description:
    "Inventory is a web app for stock, purchases and movements across stores and warehouses. Every change is logged, low stock is flagged before it runs out, and month-end stops being a recount.",
  path: "/inventory",
});

export default function Page() {
  return <InventoryPage />;
}
