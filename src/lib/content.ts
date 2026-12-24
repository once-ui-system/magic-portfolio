import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { work } from "@/resources";

const PAPERS_DIR = path.join(process.cwd(), "src", "app", "work", "projects");
const BOOKS_DIR = path.join(process.cwd(), "src", "app", "blog", "posts");
const BIB_DIR = path.join(process.cwd(), "public", "bib");

export type Topic = { id: string; label: string };

export type Publication = {
  slug: string;
  title: string;
  authors: string;
  summary: string;
  link: string;
  publishedAt: string;
  year: string;
  type: "journal" | "conference";
  venue: string;
  /** "CORE A*", "Q1, IF 8.0" and similar, already joined for display. */
  rank: string;
  format: string;
  award: string;
  /** In the order of `work.topicGroups`: methods first, then applications. */
  topics: Topic[];
  bibtex: string;
};

export type Book = {
  slug: string;
  title: string;
  authors: string;
  image: string;
  link: string;
  tag: string;
  publishedAt: string;
  year: string;
};

const allTopics: Topic[] = work.topicGroups.flatMap((group) => group.topics);

function readDir(dir: string) {
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), "utf-8"));
      return { slug: file.replace(/\.mdx$/, ""), data, content };
    });
}

const byNewest = (a: { publishedAt: string }, b: { publishedAt: string }) =>
  b.publishedAt.localeCompare(a.publishedAt);

function readBib(slug: string) {
  const file = path.join(BIB_DIR, `${slug}.bib`);
  return fs.existsSync(file) ? fs.readFileSync(file, "utf-8").trim() : "";
}

/** Value of one BibTeX field, used when a paper has no explicit venue. */
function bibField(bibtex: string, field: string) {
  const match = bibtex.match(new RegExp(`\\b${field}\\s*=\\s*[{"]+([^}"]+)`, "i"));
  return match ? match[1].trim() : "";
}

function toPublication({ slug, data }: ReturnType<typeof readDir>[number]): Publication {
  const bibtex = readBib(slug);
  const publishedAt = String(data.publishedAt);

  return {
    slug,
    // Titles are often pasted from BibTeX, where "--" means an en dash.
    title: String(data.title ?? "").trim().replace(/--/g, "–"),
    authors: String(data.authors ?? "").trim(),
    summary: data.summary ?? "",
    link: data.link ?? "",
    publishedAt,
    year: publishedAt.slice(0, 4),
    type: data.type ?? (/^@article/i.test(bibtex) ? "journal" : "conference"),
    venue: data.venue ?? (bibField(bibtex, "journal") || bibField(bibtex, "booktitle")),
    rank: [data.rank, data.impactFactor && `IF ${data.impactFactor}`].filter(Boolean).join(", "),
    format: data.format ?? "",
    award: data.award ?? "",
    topics: allTopics.filter((topic) => data.topics?.includes(topic.id)),
    bibtex,
  };
}

function toBook({ slug, data }: ReturnType<typeof readDir>[number]): Book {
  const publishedAt = String(data.publishedAt);

  return {
    slug,
    title: data.title ?? "",
    authors: data.authors ?? "",
    image: data.image ?? "",
    link: data.link ?? "",
    tag: data.tag ?? "",
    publishedAt,
    year: publishedAt.slice(0, 4),
  };
}

export function getPublications() {
  return readDir(PAPERS_DIR).map(toPublication).sort(byNewest);
}

export function getPublication(slug: string) {
  const entry = readDir(PAPERS_DIR).find((item) => item.slug === slug);
  return entry && { ...toPublication(entry), content: entry.content.trim() };
}

export function getBooks() {
  return readDir(BOOKS_DIR).map(toBook).sort(byNewest);
}

export function getBook(slug: string) {
  const entry = readDir(BOOKS_DIR).find((item) => item.slug === slug);
  return entry && { ...toBook(entry), content: entry.content.trim() };
}
