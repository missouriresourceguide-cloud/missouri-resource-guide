import { NextResponse, type NextRequest } from "next/server";

const COVERAGE_CATEGORIES = new Set([
  "basic-need",
  "family-community",
  "health-wellbeing",
  "special-populations",
  "work-finance",
  "youth-education",
  "senior-resources",
]);
const COUNTY_SCOPES = new Set(["local", "statewide", "federal"]);

/**
 * Some pages used to read ?query parameters on the server, which made every request
 * render on demand. The filtered versions are now pre-rendered at fixed paths, and
 * this rewrite maps the public query URLs onto them without changing the address
 * shown in the browser. Anything else (unknown values, other parameters) falls
 * through to the plain static page, which is what the old pages showed for them too.
 */
export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  const county = /^\/counties\/([^/]+)$/.exec(pathname);
  if (county) {
    const scope = searchParams.get("scope");
    if (scope && COUNTY_SCOPES.has(scope)) {
      const url = request.nextUrl.clone();
      url.pathname = `/counties/${county[1]}/scope/${scope}`;
      return NextResponse.rewrite(url);
    }
  }

  if (pathname === "/coverage") {
    const category = searchParams.get("category");
    if (category && COVERAGE_CATEGORIES.has(category)) {
      const url = request.nextUrl.clone();
      url.pathname = `/coverage/category/${category}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/counties/:slug", "/coverage"],
};
