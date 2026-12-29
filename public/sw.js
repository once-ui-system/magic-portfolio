// Offline reading for the installed app (features.offlineReading). Registered by
// src/components/OfflineReading.tsx, never for ordinary visitors. Pages always come from the network
// first, so nobody is shown an old version while they have a connection.
const PAGES = "reading-pages-v1";
const ASSETS = "reading-assets-v1";
const OFFLINE = "/offline";
const MAX_PAGES = 60;
const MAX_ASSETS = 500;

// The build files a page needs, read out of its HTML
const assetsIn = (html) => [
  ...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+\.(?:js|css|woff2)/g) ?? []),
];

async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys(); // oldest first
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((key) => cache.delete(key)));
}

async function saveAssets(paths) {
  const cache = await caches.open(ASSETS);
  await Promise.all(
    paths.map(async (path) => {
      // Build files never change under the same name; pictures can, so those are fetched again
      if (path.startsWith("/_next/static/") && (await cache.match(path))) return;
      const response = await fetch(path).catch(() => null);
      if (response?.ok) await cache.put(path, response);
    }),
  );
}

async function savePage(path) {
  const response = await fetch(path, { headers: { Accept: "text/html" } });
  if (!response.ok || response.redirected) return;
  if (!response.headers.get("content-type")?.includes("text/html")) return;
  // Password-protected pages are sent as "no-store": they are not kept on the device
  if (path !== OFFLINE && response.headers.get("cache-control")?.includes("no-store")) return;
  const cache = await caches.open(PAGES);
  const html = await response.clone().text();
  await cache.delete(path); // so a page opened again counts as recent
  await cache.put(path, response);
  await saveAssets(assetsIn(html));
}

self.addEventListener("install", (event) => {
  event.waitUntil(savePage(OFFLINE).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("message", (event) => {
  const { type, page, assets } = event.data ?? {};
  if (type !== "save") return;
  event.waitUntil(
    savePage(page)
      .then(() => saveAssets(assets))
      // The offline page is saved again too, so it always matches the latest deploy
      .then(() => savePage(OFFLINE))
      .then(() => Promise.all([trim(PAGES, MAX_PAGES), trim(ASSETS, MAX_ASSETS)]))
      .catch(() => {}),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const pages = await caches.open(PAGES);
        const saved = await pages.match(url.pathname, { ignoreVary: true });
        if (saved) return saved;
        // Sent to the offline page's own address, so the app that loads matches it
        if (url.pathname !== OFFLINE) return Response.redirect(OFFLINE);
        return (await pages.match(OFFLINE, { ignoreVary: true })) ?? Response.error();
      }),
    );
    return;
  }

  // Build files never change under the same name, so a saved copy is as good as the network's
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request, { ignoreVary: true }).then((saved) => saved ?? fetch(request)),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/image") || url.pathname.startsWith("/images/")) {
    event.respondWith(
      fetch(request).catch(
        async () => (await caches.match(request, { ignoreVary: true })) ?? Response.error(),
      ),
    );
  }
});
