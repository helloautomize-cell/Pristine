import { notFound } from "next/navigation";
import { env } from "@/lib/env";

/**
 * IndexNow key verification file (docs/06 section 6). Serves the key at
 * /{INDEXNOW_KEY}.txt; 404 for every other unmatched single-segment path.
 */
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!env.INDEXNOW_KEY || slug !== `${env.INDEXNOW_KEY}.txt`) {
    notFound();
  }
  return new Response(`${env.INDEXNOW_KEY}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
