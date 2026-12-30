// Tells Bing and the other IndexNow search engines which pages changed. Google doesn't take part, it
// reads the sitemap. Does nothing until `seo.indexNowKey` is set in src/resources/once-ui.config.ts
// and the site is deployed with it.
//   npm run indexnow                    pages the live sitemap dates to today or yesterday
//   npm run indexnow -- --all           every page in the live sitemap
//   npm run indexnow -- /about /blog    just these pages
//   add --dry-run to print the list without sending it
// The site is `baseURL` from the config; SITE_URL overrides it.
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const paths = args.filter((arg) => arg.startsWith("/"));

function siteFromConfig() {
  const file = new URL("../src/resources/once-ui.config.ts", import.meta.url);
  return readFileSync(file, "utf-8").match(/const baseURL\b[^=]*=\s*["'`]([^"'`]+)["'`]/)?.[1];
}

const SITE = (process.env.SITE_URL || siteFromConfig() || "").replace(/\/+$/, "");
if (!SITE) throw new Error("No baseURL in once-ui.config.ts: set SITE_URL");

async function fromSitemap() {
  const response = await fetch(`${SITE}/sitemap.xml`);
  if (!response.ok) throw new Error(`The sitemap answered ${response.status}`);
  const entries = [...(await response.text()).matchAll(/<url>(.*?)<\/url>/gs)].map(([, entry]) => ({
    url: entry.match(/<loc>(.*?)<\/loc>/)?.[1],
    date: entry.match(/<lastmod>(.*?)<\/lastmod>/)?.[1]?.slice(0, 10) ?? "",
  }));
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return entries
    .filter(({ url, date }) => url && (args.includes("--all") || date >= yesterday))
    .map(({ url }) => url);
}

async function main() {
  const keyFile = await fetch(`${SITE}/indexnow.txt`);
  const key = keyFile.ok ? (await keyFile.text()).trim() : "";
  if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) {
    console.log(`IndexNow is off: ${SITE}/indexnow.txt has no key (seo.indexNowKey)`);
    return;
  }

  const urlList = paths.length ? paths.map((path) => SITE + path) : await fromSitemap();
  if (!urlList.length) {
    console.log("Nothing changed since yesterday");
    return;
  }
  if (dryRun) {
    console.log(urlList.join("\n"));
    return;
  }

  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: new URL(SITE).host,
      key,
      keyLocation: `${SITE}/indexnow.txt`,
      urlList,
    }),
  });
  console.log(`IndexNow answered ${response.status} for ${urlList.length} pages`);
  if (!response.ok) process.exitCode = 1;
}

await main();
