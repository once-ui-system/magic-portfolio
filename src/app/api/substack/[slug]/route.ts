import { substack } from "@/resources";
import { SUBSTACK_SECONDS, getSubstackPost } from "@/utils/substack";
import { NextResponse } from "next/server";

const headers = {
  "Cache-Control": `public, max-age=0, s-maxage=${SUBSTACK_SECONDS}, stale-while-revalidate=86400`,
};

// Asked by the browser, so blog pages stay static and Substack being slow never delays them.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post =
    substack.display && substack.url && /^[a-z0-9-]{1,200}$/i.test(slug)
      ? await getSubstackPost(substack.url, slug)
      : undefined;

  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404, headers });
  return NextResponse.json(post, { headers });
}
