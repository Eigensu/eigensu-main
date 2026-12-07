import type { Metadata } from "next";
import RecruiterPage from "./RecruiterPage";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Recruiter — one pipeline from lead to joining date, for hospitality hiring",
  description:
    "Recruiter brings lead screening, candidates, openings, client approvals and referrals into one pipeline for agencies that place hospitality and F&B staff.",
  path: "/recruiter",
});

export default function Page() {
  return <RecruiterPage />;
}
