import { seo } from "@/resources";

// Proves to IndexNow that this site may announce its own pages. 404 until a key is set.
export const dynamic = "force-static";

export function GET() {
  const key = seo.indexNowKey?.trim();
  if (!key) return new Response("Not found", { status: 404 });

  return new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
