import { NextResponse } from "next/server";
import { CONTACT_EMAIL } from "@/lib/site";

// Resource suggestions are no longer saved on the server. The Add a resource form
// (/suggest and the header "Add Resource" window) now prepares a pre-filled email
// to contact@missouriresourceguide.org in the visitor's own email app instead.
const MESSAGE =
  `This endpoint no longer accepts resource suggestions. Please use the Add a resource form at /suggest, which opens a pre-filled email to ${CONTACT_EMAIL}.`;

function gone() {
  return NextResponse.json(
    { ok: false, error: MESSAGE, contactEmail: CONTACT_EMAIL, suggestUrl: "/suggest" },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET() {
  return gone();
}

export async function POST() {
  return gone();
}
