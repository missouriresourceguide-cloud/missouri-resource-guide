import zipData from "../../../data/missouri-zips.json";

export const dynamic = "force-static";

export function GET() {
  return new Response(JSON.stringify(zipData), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}
