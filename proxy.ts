import { NextResponse, type NextRequest } from "next/server";
import { isIndexableRequest } from "@/lib/env";
import redirects from "@/config/redirects.json";

/**
 * Path normalisation in a single hop. With
 * skipTrailingSlashRedirect set in next.config, the proxy owns both
 * rules: an old-site source (matched case-insensitively, ignoring
 * trailing slashes) 301s straight to its destination, and any other
 * path 301s to its lower-cased trailing-slash form. Also stamps
 * X-Robots-Tag noindex on every non-indexable request.
 */
const sourceMap = new Map<string, string>();
for (const r of redirects) {
  sourceMap.set(r.source.toLowerCase().replace(/\/+$/, "") || "/", r.destination);
}

const FILE_ROUTE = /(?:^|\/)[^/]*\.[^/]+$/;
const META_ROUTE = /\/(opengraph-image|twitter-image|icon|apple-icon)$/;
const NOINDEX_FILE = /(\.md$|\/(opengraph-image|twitter-image)[^/]*$)/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isFileRoute =
    FILE_ROUTE.test(pathname) ||
    META_ROUTE.test(pathname) ||
    pathname.startsWith("/api");
  const stripped = pathname.replace(/\/+$/, "") || "/";
  const lc = stripped.toLowerCase();

  const canonical = stripped === "/" ? "/" : `${lc}/`;
  const dest = sourceMap.get(lc);
  if (dest && dest !== canonical) {
    return NextResponse.redirect(
      new URL(dest + request.nextUrl.search, request.url),
      301,
    );
  }

  if (!isFileRoute && pathname !== canonical) {
    return NextResponse.redirect(
      new URL(canonical + request.nextUrl.search, request.url),
      301,
    );
  }

  const response = NextResponse.next();
  if (!isIndexableRequest(request.headers.get("host"))) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  } else if (NOINDEX_FILE.test(pathname)) {
    // Markdown copies and share images: readable by crawlers, kept out of Google's index.
    response.headers.set("X-Robots-Tag", "noindex");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|brand/|fonts/).*)"],
};
