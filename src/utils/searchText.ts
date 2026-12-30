import { blog, work } from "@/resources";
import { mdxToText } from "@/utils/llms";
import { buildSearchIndex } from "@/utils/searchIndex";
import { getPosts } from "@/utils/utils";

/** The paragraphs of each post and project, by the id its command palette item has. */
export type SearchText = Record<string, string[]>;

/** Markdown marks off, so a snippet reads as plain text. Code is searchable too. */
const plain = (markdown: string) =>
  markdown
    .replace(/^```.*$/gm, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|`)/g, "")
    .replace(/^\s*(#{1,6}|>|[-*]|\d+\.)\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();

/** Body text for exactly the entries the palette lists, so hidden pages never leak into it. */
export function buildSearchText(): SearchText {
  const listed = new Set(buildSearchIndex().map((entry) => entry.id));
  const folders = [
    { kind: "post", path: blog.path, dir: ["src", "app", "blog", "posts"] },
    { kind: "project", path: work.path, dir: ["src", "app", "work", "projects"] },
  ];
  return Object.fromEntries(
    folders.flatMap(({ kind, dir }) =>
      getPosts(dir).flatMap((post) => {
        const id = `${kind}:${post.slug}`;
        if (!listed.has(id)) return [];
        const paragraphs = mdxToText(post.content)
          .split(/\n\s*\n/)
          .map(plain)
          .filter(Boolean);
        return [[id, paragraphs]];
      }),
    ),
  );
}
