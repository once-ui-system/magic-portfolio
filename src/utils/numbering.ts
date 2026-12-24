import { blog, features, work } from "@/resources";
import { getSortedPosts } from "@/utils/utils";

const FOLDERS = {
  blog: ["src", "app", "blog", "posts"],
  work: ["src", "app", "work", "projects"],
};

/**
 * Labels such as "Nº 07" for every post or project, by slug. The oldest is number 1, so publishing
 * a new one never renumbers the others. Empty unless `features.numbering` is on.
 */
export function getNumberLabels(kind: keyof typeof FOLDERS): Record<string, string> {
  if (!(features.numbering ?? false)) return {};
  const format =
    (kind === "blog" ? blog : work).numberLabel ??
    ((number: number) => `Nº\u00a0${String(number).padStart(2, "0")}`);
  const posts = getSortedPosts(FOLDERS[kind]);
  return Object.fromEntries(posts.map((post, index) => [post.slug, format(posts.length - index)]));
}
