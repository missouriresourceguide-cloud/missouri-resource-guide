import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

const QUEUE = path.join(process.cwd(), "data", "corrections-queue.json");
const FIELDS = new Set([
  "Name",
  "Address",
  "Phone",
  "Website",
  "Hours",
  "Eligibility",
  "Categories",
  "Closed/No Longer Operating",
  "Other",
]);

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
  const programId = String(input.programId ?? "").trim();
  const details = String(input.details ?? "").trim();
  const fields = Array.isArray(input.fields) ? input.fields.map((item) => String(item)) : [];
  const errors: string[] = [];
  if (!programId) errors.push("Missing the resource id.");
  if (fields.length === 0 || fields.some((field) => !FIELDS.has(field))) {
    errors.push("Choose what needs updating.");
  }
  if (details.length < 10) errors.push("Describe the correction in at least 10 characters.");
  const email = String(input.email ?? "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter a valid email or leave it blank.");
  if (errors.length) return NextResponse.json({ errors }, { status: 400 });

  const record = {
    id: `cor_${randomUUID()}`,
    status: "pending_review",
    submittedAt: new Date().toISOString(),
    programId,
    fields,
    details,
    name: String(input.name ?? "").trim() || null,
    email: email || null,
  };
  const current = fs.existsSync(QUEUE) ? (JSON.parse(fs.readFileSync(QUEUE, "utf8")) as unknown[]) : [];
  current.push(record);
  fs.writeFileSync(QUEUE, JSON.stringify(current, null, 2) + "\n");
  return NextResponse.json({ ok: true, id: record.id });
}
