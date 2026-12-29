import { blog, features, protectedRoutes } from "@/resources";
import { isProtectedPath } from "@/utils/protectedPath";
import { getPosts } from "@/utils/utils";

/**
 * Where a post sits in its series (`blog.series`), and the post after it. Slugs that aren't
 * published (renamed or drafts) don't count, and password-protected posts are never offered as next.
 */
export function getSeriesStep(slug: string) {
  if (!(features.readingSeries ?? true)) return undefined;
  const series = blog.series?.find((item) => item.posts.includes(slug));
  if (!series) return undefined;

  const published = getPosts(["src", "app", "blog", "posts"]);
  const posts = series.posts.flatMap(
    (entry) =>
      published.find(
        (post) =>
          post.slug === entry &&
          (entry === slug || !isProtectedPath(`${blog.path}/${entry}`, protectedRoutes)),
      ) ?? [],
  );
  const index = posts.findIndex((post) => post.slug === slug);
  // A series of one isn't a series
  if (index === -1 || posts.length < 2) return undefined;

  return { title: series.title, position: index + 1, total: posts.length, next: posts[index + 1] };
}
