import type { Metadata } from "next";
import { AddResourceForm } from "@/components/AddResourceForm";
import { getCategories, getCounties } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Add a resource",
  description: "Suggest a Missouri community resource for review before it is added to the guide.",
  alternates: { canonical: "/suggest" },
};

export default function SuggestPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-[#083a7d]">Add a resource</h1>
      <p className="mt-3 text-muted">Tell us about a resource. We review every suggestion before it&apos;s added.</p>
      <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
        <AddResourceForm categories={getCategories()} counties={getCounties()} />
      </div>
    </div>
  );
}
