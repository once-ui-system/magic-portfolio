"use client";

import { features, protectedRoutes } from "@/resources";
import { isProtectedPath } from "@/utils/protectedPath";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  window.matchMedia("(display-mode: minimal-ui)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isAsset = (path: string) => /^\/(_next\/static|_next\/image|images)\b/.test(path);

// Takes the worker and its saved copies away from anyone who still has them
async function remove() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations
      .filter((registration) => {
        const worker = registration.active ?? registration.waiting ?? registration.installing;
        return worker && new URL(worker.scriptURL).pathname === "/sw.js";
      })
      .map((registration) => registration.unregister()),
  );
  const keys = (await window.caches?.keys()) ?? [];
  await Promise.all(
    keys.filter((key) => key.startsWith("reading-")).map((key) => caches.delete(key)),
  );
}

// Keeps every page opened in the installed app readable offline (see public/sw.js). Visitors in an
// ordinary browser tab never get the service worker.
export function OfflineReading() {
  const pathname = usePathname();

  useEffect(() => {
    if (features.offlineReading || !("serviceWorker" in navigator)) return;
    remove().catch(() => {});
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !features.offlineReading) return;
    if (!("serviceWorker" in navigator) || !isInstalled() || !navigator.onLine) return;
    if (isProtectedPath(pathname, protectedRoutes)) return;
    // Late enough that the page's images are in, and that flicking past a page doesn't save it
    const timer = setTimeout(async () => {
      try {
        await navigator.serviceWorker.register("/sw.js");
        const { active } = await navigator.serviceWorker.ready;
        const assets = performance
          .getEntriesByType("resource")
          .map((entry) => new URL(entry.name))
          .filter((url) => url.origin === location.origin && isAsset(url.pathname))
          .map((url) => url.pathname + url.search);
        active?.postMessage({ type: "save", page: pathname, assets: [...new Set(assets)] });
      } catch {}
    }, 3000);
    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}
