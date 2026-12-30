import type { SearchText } from "@/utils/searchText";
import type { KbarItem } from "@once-ui-system/core";

const SNIPPET = 90;

const wordsOf = (query: string) => query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** Whether `word` starts a word somewhere in `text` (both lower case), and where. */
function find(text: string, word: string) {
  for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + 1)) {
    if (at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1])) return at;
  }
  return -1;
}

/** A short piece of the paragraph around the first word found in it. */
function snippet(paragraph: string, words: string[]) {
  const lower = paragraph.toLowerCase();
  const found = words.map((word) => find(lower, word)).filter((at) => at !== -1);
  const start = Math.max(0, Math.min(...found) - SNIPPET / 3);
  // Cut between words, not through them
  const from = start === 0 ? 0 : paragraph.indexOf(" ", start) + 1;
  const to = paragraph.indexOf(" ", from + SNIPPET);
  const end = to === -1 ? paragraph.length : to;
  return `${from ? "…" : ""}${paragraph.slice(from, end)}${end < paragraph.length ? "…" : ""}`;
}

/** The palette's usual match: the typed text anywhere in the name, keywords or section. */
function matchesLabel(item: KbarItem, query: string) {
  return [item.name, item.keywords, item.section].some((text) =>
    text?.toLowerCase().includes(query),
  );
}

/**
 * Items for a query: the usual matches first, then posts and projects whose text has every word,
 * ranked by the paragraph that holds the most of them, with that line under the title.
 */
export function searchItems(items: KbarItem[], query: string, text: SearchText): KbarItem[] {
  const typed = query.trim().toLowerCase();
  const words = [...new Set(wordsOf(typed))];
  const direct = items.filter((item) => matchesLabel(item, typed));
  // One letter would match nearly every page
  if (typed.length < 2 || words.length === 0) return direct;

  const body = items.flatMap((item) => {
    const paragraphs = text[item.id];
    if (!paragraphs || direct.includes(item)) return [];
    const page = [item.name, item.keywords ?? "", ...paragraphs].join(" ").toLowerCase();
    if (!words.every((word) => find(page, word) !== -1)) return [];

    let best = { score: 0, paragraph: "" };
    let hits = 0;
    for (const paragraph of paragraphs) {
      const lower = paragraph.toLowerCase();
      const count = words.filter((word) => find(lower, word) !== -1).length;
      if (count === 0) continue;
      hits += 1;
      // The whole phrase beats the same words scattered
      const score = count + (lower.includes(typed) ? words.length : 0);
      // On a tie, a sentence says more than a heading
      const fuller = score === best.score && best.paragraph.length < SNIPPET / 2;
      if (score > best.score || (fuller && paragraph.length > best.paragraph.length)) {
        best = { score, paragraph };
      }
    }
    const description = best.paragraph ? snippet(best.paragraph, words) : item.description;
    return [{ item: { ...item, description }, score: best.score, hits }];
  });

  body.sort((a, b) => b.score - a.score || b.hits - a.hits);
  return [...direct, ...body.map((match) => match.item)];
}
