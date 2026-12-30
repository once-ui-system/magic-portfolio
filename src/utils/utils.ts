import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { features } from "@/resources/once-ui.config";

type Team = {
  name: string;
  role: string;
  avatar: string;
  linkedIn: string;
};

type Metadata = {
  title: string;
  /** The title search engines show, when the headline alone doesn't say what the page is about. */
  searchTitle?: string;
  subtitle?: string;
  publishedAt: string;
  /** Last meaningful edit (front matter `updatedAt`). Falls back to `publishedAt` where a date is needed. */
  updatedAt?: string;
  summary: string;
  image?: string;
  images: string[];
  tag?: string;
  team: Team[];
  link?: string;
  /** `draft: true` in front matter: only rendered by `next dev`, never built for production. */
  draft: boolean;
  /** Projects only: slugs of blog posts shown as "Related writing". */
  related: string[];
  /** Projects only: the three cards the cover turns into on the work page (`features.projectStory`). */
  story: { title: string; text: string; image?: string }[];
};

import { notFound } from "next/navigation";

/** Front matter list of strings; anything else (a lone string, numbers, blanks) is dropped. */
function asTextList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Front matter `story`: panels with both a title and a text; anything else is dropped. */
function asStory(value: unknown): Metadata["story"] {
  if (!Array.isArray(value)) return [];
  const text = (item: unknown) => (typeof item === "string" ? item.trim() : "");
  return value
    .map((panel) => ({
      title: text(panel?.title),
      text: text(panel?.text),
      image: text(panel?.image) || undefined,
    }))
    .filter((panel) => panel.title && panel.text);
}

function getMDXFiles(dir: string) {
  if (!fs.existsSync(dir)) {
    notFound();
  }

  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx");
}

function readMDXFile(filePath: string) {
  if (!fs.existsSync(filePath)) {
    notFound();
  }

  const rawContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(rawContent);

  const metadata: Metadata = {
    title: data.title || "",
    searchTitle:
      typeof data.searchTitle === "string" ? data.searchTitle.trim() || undefined : undefined,
    subtitle: data.subtitle || "",
    publishedAt: data.publishedAt,
    updatedAt: data.updatedAt || undefined,
    summary: data.summary || "",
    image: data.image || "",
    images: data.images || [],
    // One topic per post; anything else (a list, a number) is ignored
    tag: typeof data.tag === "string" && data.tag.trim() ? data.tag.trim() : undefined,
    team: data.team || [],
    link: data.link || "",
    draft: data.draft === true,
    related: asTextList(data.related),
    story: asStory(data.story),
  };

  return { metadata, content };
}

function getMDXData(dir: string) {
  const mdxFiles = getMDXFiles(dir);
  return mdxFiles.map((file) => {
    const { metadata, content } = readMDXFile(path.join(dir, file));
    const slug = path.basename(file, path.extname(file));

    return {
      metadata,
      slug,
      content,
    };
  });
}

/** Drafts can be previewed while running `next dev`; production builds never include them. */
export const showDrafts = process.env.NODE_ENV === "development";

/**
 * Whether a `publishedAt` still lies in the future (`features.scheduledPosts`). A date without a
 * time means midnight UTC; add a time and offset ("2026-05-01T09:00:00+02:00") to be exact.
 */
export function isScheduled(publishedAt: string) {
  return (features.scheduledPosts ?? true) && new Date(publishedAt).getTime() > Date.now();
}

/**
 * Posts or projects in a folder. Drafts and scheduled entries are left out, so lists, the sitemap
 * and the RSS feed never show them. Pages pass `includeDrafts` to open one by its URL, which only
 * works in `next dev`, and `includeScheduled` to build a page ahead of its date.
 */
export function getPosts(
  customPath = ["", "", "", ""],
  { includeDrafts = false, includeScheduled = false } = {},
) {
  // Posts are read at build time, and again while one is scheduled. The ignore comment keeps Next
  // from tracing the whole project (images and video included) into every server function.
  const postsDir = path.join(/* turbopackIgnore: true */ process.cwd(), ...customPath);
  const preview = includeDrafts && showDrafts;
  return getMDXData(postsDir).filter(
    (post) =>
      (!post.metadata.draft || preview) &&
      (includeScheduled || preview || !isScheduled(post.metadata.publishedAt)),
  );
}

/** Posts newest first, optionally cut to `range` (1-based, inclusive): [1, 3] is the newest three. */
export function getSortedPosts(customPath: string[], range?: [number, number?]) {
  const sorted = getPosts(customPath).sort(
    (a, b) =>
      new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime(),
  );
  return range ? sorted.slice(range[0] - 1, range[1] ?? sorted.length) : sorted;
}

/** Words a reader actually reads: MDX imports, JSX tags and link targets don't count. */
export function countWords(content: string) {
  return content
    .replace(/^(import|export)\s.*$/gm, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\]\([^)]*\)/g, "]")
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

/** Reading time in whole minutes at 200 words a minute, never less than one. */
export function readingTime(content: string) {
  return Math.max(1, Math.ceil(countWords(content) / 200));
}
