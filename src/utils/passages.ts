import { about, blog, person, protectedRoutes, work } from "@/resources";
import { mdxToText } from "@/utils/llms";
import { isProtectedPath } from "@/utils/protectedPath";
import { slugify } from "@/utils/rehypeHeadingIds";
import { isRouteEnabled } from "@/utils/routes";
import { getPosts } from "@/utils/utils";
import { textOf } from "@once-ui-system/core/mdx";

export type Passage = {
  id: string;
  /** "about" passages come from the About page, not from a post or project */
  kind: "post" | "project" | "about";
  /** The page it's from, and the section within it */
  title: string;
  heading?: string;
  href: string;
  text: string;
};

const MIN_WORDS = 45;
const MAX_WORDS = 130;
const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

const plain = (markdown: string) =>
  markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|`)/g, "")
    .replace(/^\s*(?:[-*]|\d+\.|>)\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();

/** A page cut at its headings into passages of a few sentences each. */
function cut(kind: Passage["kind"], title: string, path: string, content: string): Passage[] {
  const passages: Passage[] = [];
  const seen = new Set<string>();
  // Code blocks are left out: they make poor answers, and their "#" comments look like headings
  // Removed after mdxToText, which turns <CodeBlock> components into fences of their own
  const sections = mdxToText(content)
    .replace(/(`{3,})[\s\S]*?\1/g, "")
    .split(/^#{2,3}\s+(?=\S)/m);

  sections.forEach((section, index) => {
    // The first piece is whatever comes before the first heading
    const breakAt = index === 0 ? -1 : section.indexOf("\n");
    const heading =
      index === 0 ? undefined : plain(breakAt === -1 ? section : section.slice(0, breakAt));
    const id = heading ? slugify(heading) : "";
    // A repeated heading gets a numbered id on the page, so link to the page instead of guessing
    const href = id && !seen.has(id) ? `${path}#${id}` : path;
    seen.add(id);

    let block: string[] = [];
    const flush = () => {
      const text = block.join(" ");
      block = [];
      if (words(text) < 8) return;
      passages.push({ id: `${path}:${passages.length}`, kind, title, heading, href, text });
    };
    for (const paragraph of section.slice(breakAt + 1).split(/\n\s*\n/)) {
      const text = plain(paragraph);
      if (!text || /^-{3,}$/.test(text)) continue;
      const size = words(block.join(" "));
      if (size >= MIN_WORDS && size + words(text) > MAX_WORDS) flush();
      block.push(text);
    }
    flush();
  });
  return passages;
}

const isPublic = (path: string) => isRouteEnabled(path) && !isProtectedPath(path, protectedRoutes);

/** The About page as passages, so "where did you study?" has an answer. */
function profile(): Passage[] {
  if (!isPublic(about.path)) return [];
  const entry = (title: string, text: string): Passage => ({
    id: `about:${title}`,
    kind: "about",
    title,
    href: about.path,
    text,
  });
  const list: Passage[] = [];
  if (about.intro.display) {
    list.push(entry(about.intro.title, plain(textOf(about.intro.description))));
  }
  if (about.work.display && about.work.experiences.length) {
    const jobs = about.work.experiences.map(
      (job) => `${job.role} at ${job.company} (${job.timeframe})`,
    );
    list.push(entry(about.work.title, `Jobs and experience: ${jobs.join(", ")}.`));
  }
  if (about.studies.display && about.studies.institutions.length) {
    const schools = about.studies.institutions.map(
      (school) => `${school.name}. ${plain(textOf(school.description))}`,
    );
    list.push(entry(about.studies.title, `Study and education: ${schools.join(" ")}`));
  }
  if (about.technical.display && about.technical.skills.length) {
    const skills = about.technical.skills.map((skill) => skill.title);
    list.push(entry(about.technical.title, `Skills and tools: ${skills.join(", ")}.`));
  }
  if (person.email) {
    list.push(entry("Contact", `To hire, contact or work with me, email ${person.email}.`));
  }
  return list;
}

/** Every public post, project and the About page, cut into passages. */
export function buildPassages(): Passage[] {
  const folders = [
    { kind: "post", path: blog.path, dir: ["src", "app", "blog", "posts"] },
    { kind: "project", path: work.path, dir: ["src", "app", "work", "projects"] },
  ] as const;
  return [
    ...folders.flatMap(({ kind, path, dir }) =>
      isPublic(path)
        ? getPosts([...dir])
            .filter((post) => isPublic(`${path}/${post.slug}`))
            .flatMap((post) => cut(kind, post.metadata.title, `${path}/${post.slug}`, post.content))
        : [],
    ),
    ...profile(),
  ];
}
