import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import taxonomy from "../../../../data/taxonomy.json";
import counties from "../../../../data/counties.json";

type Pair = { category: string; subcategory: string };

const QUEUE = path.join(process.cwd(), "data", "submissions-queue.json");
const AREAS = new Set(["statewide", "federal", "virtual", ...counties.map((county) => county.id)]);

function pairs(): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const category of taxonomy.categories) {
    map.set(category.id, new Set(category.subcategories.map((sub) => sub.id)));
  }
  return map;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Send a JSON body." }, { status: 400 });
  }
  const input = body as Record<string, unknown>;
  const errors: string[] = [];
  const name = String(input.name ?? "").trim();
  const serviceArea = String(input.serviceArea ?? "").trim();
  const description = String(input.description ?? "").trim();
  const classifications = Array.isArray(input.classifications) ? input.classifications : [];
  if (name.length < 2) errors.push("Enter the program or organization name.");
  if (!AREAS.has(serviceArea)) errors.push("Choose a county, Statewide, Federal, or Virtual.");
  if (description.length < 20) errors.push("Describe the resource in at least 20 characters.");
  const allowed = pairs();
  const cleanPairs: Pair[] = [];
  if (classifications.length === 0) errors.push("Add at least one category and subcategory.");
  for (const item of classifications) {
    if (!item || typeof item !== "object") {
      errors.push("Each category row needs a category and subcategory.");
      continue;
    }
    const category = String((item as Pair).category ?? "");
    const subcategory = String((item as Pair).subcategory ?? "");
    if (!allowed.get(category)?.has(subcategory)) {
      errors.push("Choose a subcategory that belongs to its category.");
    } else {
      cleanPairs.push({ category, subcategory });
    }
  }
  const website = String(input.website ?? "").trim();
  const email = String(input.email ?? "").trim();
  if (website && !/^https:\/\/.+/i.test(website)) errors.push("Website must start with https://.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter a valid email or leave it blank.");
  if (errors.length) return NextResponse.json({ errors }, { status: 400 });

  const record = {
    id: `sub_${randomUUID()}`,
    status: "pending_review",
    submittedAt: new Date().toISOString(),
    name,
    serviceArea,
    classifications: cleanPairs,
    streetAddress: String(input.streetAddress ?? "").trim() || null,
    city: String(input.city ?? "").trim() || null,
    phone: String(input.phone ?? "").trim() || null,
    website: website || null,
    email: email || null,
    contactPerson: String(input.contactPerson ?? "").trim() || null,
    notes: String(input.notes ?? "").trim() || null,
    description,
  };
  const current = fs.existsSync(QUEUE) ? (JSON.parse(fs.readFileSync(QUEUE, "utf8")) as unknown[]) : [];
  current.push(record);
  fs.writeFileSync(QUEUE, JSON.stringify(current, null, 2) + "\n");
  return NextResponse.json({ ok: true, id: record.id });
}
