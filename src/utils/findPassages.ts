import type { Passage } from "@/utils/passages";

// Ranks passages for a question in the browser (BM25 with a bonus for titles and headings).
// No model and no service: it finds what was written, it doesn't write anything.

const STOP = new Set(
  "a about after also am an and any are as at be been before but by can could did do does doing ever for from get gets give had has have her him his how i if in into is it its just like make makes me more most much my need no not now of on or our out own really say says she should so some someone something such tell than that the their them then there these they thing things this those to too up us use very want was way we were what when where which who whom why will with would you your".split(
    " ",
  ),
);

/** Folds common endings so "protect", "protected" and "protecting" meet. */
function stem(word: string) {
  if (word.length <= 3) return word;
  return word
    .replace(/(?:ies|ied)$/, "y")
    .replace(/(?:ization|ation|ating|ated|ates|ate)$/, "at")
    .replace(/(?:ness|ment|ful|ity|ly)$/, "")
    .replace(/(?:ing|ed|es|s|er|ers|e|y)$/, "")
    .replace(/([bdfgklmnprt])\1$/, "$1");
}

const tokens = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}|['’]/gu, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 1 && !STOP.has(word))
    .map(stem);

export function createFinder(passages: Passage[], synonyms: string[] = [], name = "") {
  const groups = synonyms.map((group) => [...new Set(tokens(group))]);
  const entries = passages.map((passage) => {
    const list = tokens(passage.text);
    const counts = new Map<string, number>();
    for (const token of list) counts.set(token, (counts.get(token) ?? 0) + 1);
    return {
      passage,
      counts,
      title: new Set(tokens(passage.title)),
      heading: new Set(tokens(passage.heading ?? "")),
      length: list.length,
    };
  });
  const seenIn = new Map<string, number>();
  for (const { counts, title, heading } of entries) {
    for (const token of new Set([...counts.keys(), ...title, ...heading])) {
      seenIn.set(token, (seenIn.get(token) ?? 0) + 1);
    }
  }
  const total = entries.length;
  const rarity = new Map(
    [...seenIn].map(([token, n]) => [token, Math.log(1 + (total - n + 0.5) / (n + 0.5))]),
  );
  const average = entries.reduce((sum, entry) => sum + entry.length, 0) / (total || 1);
  // "Where did you study?" asks about the person more than about any post
  const personal = new RegExp(`\\b(you|your${name ? `|${name}` : ""})\\b`, "i");

  /** The passages that best answer a question, best first. Empty when nothing is about it. */
  return (question: string, limit = 4, perPage = 2): Passage[] => {
    const asked = [...new Set(tokens(question))];
    if (asked.length === 0) return [];

    const query = new Map(asked.map((token) => [token, 1]));
    for (const group of groups) {
      if (!asked.some((token) => group.includes(token))) continue;
      for (const token of group) if (!query.has(token)) query.set(token, 0.35);
    }
    // A word the site never uses counts as rare, so a question mostly about it finds nothing
    const unknown = Math.log(1 + total);
    const possible = asked.reduce((sum, token) => sum + (rarity.get(token) ?? unknown), 0);

    const scored = entries.flatMap((entry) => {
      let score = 0;
      let covered = 0;
      for (const [token, weight] of query) {
        const rare = rarity.get(token);
        const count = entry.counts.get(token) ?? 0;
        const inTitle = entry.title.has(token);
        const inHeading = entry.heading.has(token);
        if (rare === undefined || (!count && !inTitle && !inHeading)) continue;
        const density = (count * 2.2) / (count + 1.2 * (0.25 + (0.75 * entry.length) / average));
        score += weight * rare * (density + (inTitle ? 0.9 : 0) + (inHeading ? 0.7 : 0));
        covered += weight * rare;
      }
      const coverage = Math.min(covered / possible, 1);
      if (personal.test(question) && entry.passage.kind === "about") score *= 1.5;
      return coverage < 0.45
        ? []
        : [{ passage: entry.passage, score: score * (0.4 + 0.6 * coverage) }];
    });
    scored.sort((a, b) => b.score - a.score);

    const best = scored[0]?.score ?? 0;
    const used = new Map<string, number>();
    const picked: Passage[] = [];
    for (const { passage, score } of scored) {
      if (picked.length === limit || score < best * 0.45) break;
      const page = passage.href.split("#")[0];
      const count = used.get(page) ?? 0;
      if (count >= perPage) continue;
      used.set(page, count + 1);
      picked.push(passage);
    }
    return picked;
  };
}
