// Copies a blog post to the clipboard as rich text, ready to paste into Substack's editor.
// Substack has no publishing API, so pasting and publishing stay yours.
//
//   npm run substack -- <post>          the opening (about 40%) and a "continue reading" link
//   npm run substack -- <post> --full   the whole post, with an "Originally published" line
//
// Turn it on with `substackCopy.enabled` in src/resources/once-ui.config.ts.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { evaluate } from "@mdx-js/mdx";
import matter from "gray-matter";
import { createElement, Fragment } from "react";
import * as runtime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import remarkMath from "remark-math";

const EXCERPT_SHARE = 0.4;

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const POSTS = path.join(ROOT, "src", "app", "blog", "posts");
const config = readFileSync(path.join(ROOT, "src", "resources", "once-ui.config.ts"), "utf-8");
const block = config.match(/const substackCopy\b[^=]*=\s*\{([\s\S]*?)\n\};/)?.[1] ?? "";
const SITE = (config.match(/const baseURL\b[^=]*=\s*["']([^"']+)["']/)?.[1] ?? "").replace(
  /\/+$/,
  "",
);
const SUBSTACK = (block.match(/\burl:\s*["']([^"']*)["']/)?.[1] ?? "").replace(/\/+$/, "");

function stop(message) {
  console.error(message);
  process.exit(1);
}

if (!/\benabled:\s*true\b/.test(block)) {
  stop("Off. Set substackCopy.enabled to true in src/resources/once-ui.config.ts");
}

const args = process.argv.slice(2);
const slug = args.find((arg) => !arg.startsWith("--"));
const full = args.includes("--full");
const file = slug && path.join(POSTS, `${path.basename(slug)}.mdx`);
if (!file || !existsSync(file)) {
  const posts = readdirSync(POSTS).filter((name) => name.endsWith(".mdx"));
  stop(
    `Usage: npm run substack -- <post> [--full]\n\nPosts:\n  ${posts.join("\n  ").replace(/\.mdx/g, "")}`,
  );
}

const { data, content } = matter(readFileSync(file, "utf-8"));
const url = `${SITE}/blog/${slug}`;
const absolute = (link = "") =>
  link.startsWith("/") || link.startsWith("#")
    ? link[0] === "#"
      ? url + link
      : SITE + link
    : link;

const textOfNode = (node) => node.value ?? (node.children ?? []).map(textOfNode).join(" ");
const countWords = (text) => text.split(/\s+/).filter(Boolean).length;

/** Cuts the post to its opening, at a heading when one comes soon after the target length. */
function excerpt() {
  return (tree) => {
    const total = countWords(textOfNode(tree));
    let words = 0;
    let cut = tree.children.length;
    for (const [index, node] of tree.children.entries()) {
      const enough = words >= total * EXCERPT_SHARE;
      if (enough && (node.type === "heading" || words >= total * 0.6)) {
        cut = index;
        break;
      }
      words += countWords(textOfNode(node));
    }
    tree.children = tree.children.slice(0, cut);
  };
}

// Plain HTML stand-ins for the components posts use. Anything else keeps only what's inside it.
const inside = ({ children }) => createElement(Fragment, null, children);
const components = {
  a: ({ href, children }) => createElement("a", { href: absolute(href) }, children),
  img: ({ src, alt }) => createElement("img", { src: absolute(src), alt }),
  Media: ({ src, alt = "" }) => createElement("img", { src: absolute(src), alt }),
  SmartLink: ({ href, children }) => createElement("a", { href: absolute(href) }, children),
  Button: ({ href, label, children }) =>
    href
      ? createElement("p", null, createElement("a", { href: absolute(href) }, label ?? children))
      : null,
  Heading: ({ as = "h2", children }) => createElement(as, null, children),
  Text: ({ children }) => createElement("p", null, children),
  InlineCode: ({ children }) => createElement("code", null, children),
  CodeBlock: ({ codes = [] }) =>
    codes.map(({ code }) => createElement("pre", { key: code }, createElement("code", null, code))),
  Table: ({ data: table }) =>
    createElement(
      "table",
      null,
      createElement(
        "tbody",
        null,
        [table?.headers?.map((header) => header.content), ...(table?.rows ?? [])]
          .filter(Boolean)
          .map((row, i) =>
            createElement(
              "tr",
              { key: i },
              row.map((cell, j) => createElement("td", { key: j }, cell)),
            ),
          ),
      ),
    ),
};
// Every component the post names has to exist, or MDX refuses to render
for (const [, name] of content.matchAll(/<([A-Z]\w*)/g)) components[name] ??= inside;

const { default: Post } = await evaluate(content, {
  ...runtime,
  // Math is read as the site reads it: without this, braces inside $$ would run as code
  remarkPlugins: [[remarkMath, { singleDollarTextMath: false }], ...(full ? [] : [excerpt])],
});
const body = renderToStaticMarkup(createElement(Post, { components }));
const html = full
  ? `<p><em>Originally published on <a href="${url}">${new URL(url).host}</a>.</em></p>${body}`
  : `${body}<p><strong><a href="${url}">Continue reading →</a></strong></p>`;

const preview = path.join(tmpdir(), `substack-${slug}.html`);
writeFileSync(preview, `<!doctype html><meta charset="utf-8">${html}`);

function copy() {
  const options = { input: html, stdio: ["pipe", "ignore", "ignore"] };
  try {
    if (process.platform === "darwin") {
      const hex = Buffer.from(html, "utf-8").toString("hex");
      execFileSync("osascript", ["-"], {
        ...options,
        input: `set the clipboard to «data HTML${hex}»`,
      });
    } else if (process.env.WAYLAND_DISPLAY) {
      execFileSync("wl-copy", ["--type", "text/html"], options);
    } else {
      execFileSync("xclip", ["-selection", "clipboard", "-t", "text/html"], options);
    }
    return true;
  } catch {
    return false;
  }
}

console.log(`
${copy() ? `Copied ${full ? "the full post" : "the opening"} to the clipboard.` : "Couldn't reach the clipboard: open the preview file and copy from your browser."}

  Title     ${data.title}
  Subtitle  ${data.subtitle || data.summary || ""}
  Cover     ${data.image ? absolute(data.image) : "(none)"}
  URL slug  ${slug}   (set it in the Substack post settings so it matches your site)
  Site      ${url}${data.draft ? "   (a draft: not on the site yet)" : ""}
  Preview   ${preview}
  Editor    ${SUBSTACK ? `${SUBSTACK}/publish/post?type=newsletter` : "set substackCopy.url to link it here"}
`);
