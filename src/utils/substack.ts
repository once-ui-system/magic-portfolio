export type SubstackPost = {
  url: string;
  hearts: number;
  comments: number;
};

/** How long Substack's answer is reused. */
export const SUBSTACK_SECONDS = 60 * 60;

/**
 * The Substack post with this slug, from the publication's public API. Substack has no official
 * one, so anything unexpected means "no post" rather than an error.
 */
export async function getSubstackPost(
  publication: string,
  slug: string,
): Promise<SubstackPost | undefined> {
  const base = publication.replace(/\/+$/, "");
  try {
    const response = await fetch(`${base}/api/v1/posts/${encodeURIComponent(slug)}`, {
      headers: { "User-Agent": "magic-portfolio" },
      next: { revalidate: SUBSTACK_SECONDS },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return undefined;
    const post = await response.json();
    if (post?.slug !== slug) return undefined;
    return {
      url: typeof post.canonical_url === "string" ? post.canonical_url : `${base}/p/${slug}`,
      hearts: Number(post.reaction_count) || 0,
      comments: Number(post.comment_count) || 0,
    };
  } catch {
    return undefined;
  }
}
