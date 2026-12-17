import { getProfiles } from "@/lib/catalog";
import { toDirectoryProfile } from "@/lib/directory-data";

export const dynamic = "force-static";

export function GET() {
  const body = JSON.stringify(getProfiles().map(toDirectoryProfile));
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}
