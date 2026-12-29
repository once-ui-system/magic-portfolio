// Writes a long excerpt of a blog post for LinkedIn, Medium and DEV, each pointing back to your
// site. Nothing is sent anywhere: you paste and publish.
//
//   npm run crosspost -- <post>
//
// Turn it on with `crossPost.enabled` in src/resources/once-ui.config.ts.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessor } from "@mdx-js/mdx";
import matter from "gray-matter";
import remarkMath from "remark-math";

const EXCERPT_SHARE = 0.4;
const EXCERPT_MIN_WORDS = 250;
const LINKEDIN_LIMIT = 3000;

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const POSTS = path.join(ROOT, "src", "app", "blog", "posts");
const config = readFileSync(path.join(ROOT, "src", "resources", "once-ui.config.ts"), "utf-8");
const block = config.match(/const crossPost\b[^=]*=\s*\{([\s\S]*?)\n\};/)?.[1] ?? "";
const SITE = (config.match(/const baseURL\b[^=]*=\s*["']([^"']+)["']/)?.[1] ?? "").replace(
  /\/+$/,
  "",
);

function stop(message) {
  console.error(message);
  process.exit(1);
}

if (!/\benabled:\s*true\b/.test(block)) {
  stop("Off. Set crossPost.enabled to true in src/resources/once-ui.config.ts");
}

const slug = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
const file = slug && path.join(POSTS, `${path.basename(slug)}.mdx`);
if (!file || !existsSync(file)) {
  const posts = readdirSync(POSTS).filter((name) => name.endsWith(".mdx"));
  stop(
    `Usage: npm run crosspost -- <post>\n\nPosts:\n  ${posts.join("\n  ").replace(/\.mdx/g, "")}`,
  );
}

const { data, content } = matter(readFileSync(file, "utf-8"));
const url = `${SITE}/blog/${slug}`;
const absolute = (link = "") =>
  link.startsWith("/") ? SITE + link : link.startsWith("#") ? url + link : link;

const tree = createProcessor({
  remarkPlugins: [[remarkMath, { singleDollarTextMath: false }]],
}).parse(content);

const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fence = (code, language = "") => `\`\`\`${language}\n${code.trim()}\n\`\`\``;

// How each kind of output writes the same things
const formats = {
  markdown: {
    text: (value) => value,
    paragraph: (inner) => inner,
    heading: (inner, depth) => `${"#".repeat(depth)} ${inner}`,
    strong: (inner) => `**${inner}**`,
    emphasis: (inner) => `*${inner}*`,
    inlineCode: (value) => `\`${value}\``,
    code: fence,
    link: (inner, href) => `[${inner}](${href})`,
    image: (alt, src) => `![${alt}](${src})`,
    list: (items, ordered) =>
      items.map((item, i) => `${ordered ? `${i + 1}.` : "-"} ${item}`).join("\n"),
    quote: (inner) => inner.replace(/^/gm, "> "),
    rule: () => "---",
  },
  text: {
    text: (value) => value,
    paragraph: (inner) => inner,
    heading: (inner) => inner,
    strong: (inner) => inner,
    emphasis: (inner) => inner,
    inlineCode: (value) => value,
    code: (value) => value.trim(),
    link: (inner) => inner,
    image: () => "",
    list: (items, ordered) =>
      items.map((item, i) => `${ordered ? `${i + 1}.` : "•"} ${item}`).join("\n"),
    quote: (inner) => inner,
    rule: () => "",
  },
  html: {
    text: escapeHtml,
    paragraph: (inner) => `<p>${inner}</p>`,
    heading: (inner, depth) => `<h${depth}>${inner}</h${depth}>`,
    strong: (inner) => `<strong>${inner}</strong>`,
    emphasis: (inner) => `<em>${inner}</em>`,
    inlineCode: (value) => `<code>${escapeHtml(value)}</code>`,
    code: (value) => `<pre><code>${escapeHtml(value.trim())}</code></pre>`,
    link: (inner, href) => `<a href="${escapeHtml(href)}">${inner}</a>`,
    image: (alt, src) => `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">`,
    list: (items, ordered) => {
      const tag = ordered ? "ol" : "ul";
      return `<${tag}>${items.map((item) => `<li>${item}</li>`).join("")}</${tag}>`;
    },
    quote: (inner) => `<blockquote>${inner}</blockquote>`,
    rule: () => "<hr>",
  },
};

/** Code samples passed to CodeBlock as a `codes` expression. */
function samples(expression) {
  const literals = expression.matchAll(/\bcode:\s*(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\])*")/g);
  return [...literals].map(([, literal]) =>
    literal.startsWith("`")
      ? literal.slice(1, -1).replace(/\\([`$\\/])/g, "$1")
      : JSON.parse(literal),
  );
}

const BLOCKS = new Set(["root", "blockquote", "listItem", "mdxJsxFlowElement"]);

function render(node, to) {
  const inner = () =>
    (node.children ?? [])
      .map((child) => render(child, to))
      .filter(Boolean)
      .join(BLOCKS.has(node.type) ? (to === formats.html ? "" : "\n\n") : "");

  switch (node.type) {
    case "text":
      return to.text(node.value.replace(/\s*\n\s*/g, " "));
    case "paragraph":
      return to.paragraph(inner());
    case "heading":
      return to.heading(inner(), node.depth);
    case "strong":
      return to.strong(inner());
    case "emphasis":
      return to.emphasis(inner());
    case "inlineCode":
    case "inlineMath":
      return to.inlineCode(node.value);
    case "code":
      return to.code(node.value, node.lang ?? "");
    case "math":
      return to.code(node.value, "math");
    case "link":
      return to.link(inner(), absolute(node.url));
    case "image":
      return to.image(node.alt ?? "", absolute(node.url));
    case "list":
      return to.list(
        node.children.map((item) => render(item, to)),
        node.ordered,
      );
    case "blockquote":
      return to.quote(inner());
    case "thematicBreak":
      return to.rule();
    case "break":
      return "\n";
    case "mdxJsxFlowElement":
    case "mdxJsxTextElement": {
      const attribute = (name) => node.attributes.find((item) => item.name === name)?.value;
      if (node.name === "Media")
        return to.image(attribute("alt") ?? "", absolute(attribute("src")));
      if (node.name === "SmartLink") return to.link(inner(), absolute(attribute("href")));
      if (node.name === "CodeBlock") {
        return samples(attribute("codes")?.value ?? "")
          .map((code) => to.code(code))
          .join("\n\n");
      }
      // Other components only work on the site: keep the words inside them
      return inner();
    }
    // Imports, exports, comments and {expressions}
    case "mdxjsEsm":
    case "mdxFlowExpression":
    case "mdxTextExpression":
      return "";
    default:
      return inner();
  }
}

/** The opening of the post: about 40%, ending at a heading when one comes soon after. */
function excerpt() {
  const count = (node) => render(node, formats.text).split(/\s+/).filter(Boolean).length;
  const total = tree.children.reduce((sum, node) => sum + count(node), 0);
  const target = Math.max(EXCERPT_MIN_WORDS, total * EXCERPT_SHARE);
  const picked = [];
  let words = 0;
  for (const node of tree.children) {
    if (words >= target && (node.type === "heading" || words >= target * 1.5)) break;
    picked.push(node);
    words += count(node);
  }
  return picked;
}

const nodes = excerpt();
const whole = nodes.length === tree.children.length;
const join = (to, list, glue = "\n\n") =>
  list
    .map((node) => render(node, to))
    .filter(Boolean)
    .join(glue);
const more = whole ? "Originally published at" : "Continue reading at";

/** LinkedIn takes 3000 characters of plain text, so whole paragraphs are added while they fit. */
function linkedIn() {
  const footer = `\n\n${more} ${url}`;
  let text = data.title ?? slug;
  for (const node of nodes) {
    const next = render(node, formats.text);
    if (!next) continue;
    if (text.length + next.length + 2 + footer.length > LINKEDIN_LIMIT) break;
    text += `\n\n${next}`;
  }
  return `${text}${footer}\n`;
}

const tag = String(data.tag ?? "")
  .toLowerCase()
  .replace(/[^a-z0-9]/g, "");
const devTo = `---
title: ${JSON.stringify(data.title ?? slug)}
published: false
description: ${JSON.stringify(data.summary ?? "")}
tags: ${tag}
canonical_url: ${url}${data.image ? `\ncover_image: ${absolute(data.image)}` : ""}
---

${join(formats.markdown, nodes)}

**[${more} ${new URL(url).host}](${url})**
`;

const medium = `<!doctype html><meta charset="utf-8"><title>${escapeHtml(data.title ?? slug)}</title>
<h1>${escapeHtml(data.title ?? slug)}</h1>
${join(formats.html, nodes, "\n")}
<p><strong><a href="${escapeHtml(url)}">${more} ${new URL(url).host}</a></strong></p>
`;

const out = path.join(tmpdir(), `crosspost-${slug}`);
mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "linkedin.txt"), linkedIn());
writeFileSync(path.join(out, "medium.html"), medium);
writeFileSync(path.join(out, "devto.md"), devTo);

console.log(`
${data.title}
${url}${data.draft ? "   (a draft: not on the site yet)" : ""}

  LinkedIn  ${path.join(out, "linkedin.txt")}
            paste into a new post: https://www.linkedin.com/feed/
  Medium    ${path.join(out, "medium.html")}
            open it in a browser, copy all, paste into https://medium.com/new-story
            then set the canonical link in the story's advanced settings to the address above
  DEV       ${path.join(out, "devto.md")}
            paste into https://dev.to/new (canonical_url is set, published is false)
`);
