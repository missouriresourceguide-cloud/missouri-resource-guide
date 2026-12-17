import type { Metadata } from "next";
import { CoverageView } from "@/components/CoverageView";

export const metadata: Metadata = {
  title: "Coverage",
  description: "See which Missouri counties have local and regional listings for each kind of help.",
  alternates: { canonical: "/coverage" },
};

export default function CoveragePage() {
  return <CoverageView categoryParam={undefined} />;
}
