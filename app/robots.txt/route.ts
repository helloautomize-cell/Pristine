import { readFileSync } from "node:fs";
import path from "node:path";
import { headers } from "next/headers";
import { isIndexableRequest } from "@/lib/env";

/**
 * robots.txt served byte-exact from public-seo/: the prelaunch file
 * (Disallow: /) on every non-indexable request, including *.vercel.app
 * hosts, and the launch file (with the AI crawler groups) only when
 * SITE_INDEXABLE=true on the production host.
 */
export async function GET() {
  const host = (await headers()).get("host");
  const file = isIndexableRequest(host)
    ? "robots.launch.txt"
    : "robots.prelaunch.txt";
  const body = readFileSync(path.join(process.cwd(), "public-seo", file), "utf8");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
