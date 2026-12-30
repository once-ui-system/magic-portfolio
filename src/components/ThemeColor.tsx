"use client";

import { useEffect } from "react";

// Keeps the browser's toolbar (and an installed app's title bar) the colour of the page, whichever
// theme is showing. A fixed meta tag can't: the theme switcher may disagree with the device.
export function ThemeColor() {
  useEffect(() => {
    const root = document.documentElement;
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!context) return;

    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.append(meta);
    }

    const sync = () => {
      const color = getComputedStyle(root).getPropertyValue("--page-background").trim();
      if (!color) return;
      // Painted and read back, so the tag gets plain RGB from whatever colour format the token uses
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
      meta.content = `rgb(${red}, ${green}, ${blue})`;
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme", "data-neutral", "data-aesthetic"],
    });
    return () => observer.disconnect();
  }, []);

  return null;
}
