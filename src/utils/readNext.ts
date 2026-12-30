import { getSortedPosts } from "@/utils/utils";

/**
 * What to read after a post: posts with the same topic (front matter `tag`) first, and within each
 * group the ones published closest to it. A tie goes to the newer post. Returns up to `count` slugs.
 */
export function getReadNext(slug: string, count = 2) {
  const posts = getSortedPosts(["src", "app", "blog", "posts"]);
  const current = posts.find((post) => post.slug === slug);
  // A draft open in `next dev` isn't in the list: fall back to the most recent posts
  if (!current) return posts.slice(0, count).map((post) => post.slug);

  const time = (date: string) => new Date(date).getTime();
  const published = time(current.metadata.publishedAt);
  const { tag } = current.metadata;

  return posts
    .filter((post) => post.slug !== slug)
    .map((post) => ({
      slug: post.slug,
      sameTopic: tag !== undefined && post.metadata.tag === tag,
      distance: Math.abs(time(post.metadata.publishedAt) - published),
    }))
    .sort((a, b) => Number(b.sameTopic) - Number(a.sameTopic) || a.distance - b.distance)
    .slice(0, count)
    .map((post) => post.slug);
}
