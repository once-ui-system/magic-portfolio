"use client";

import { Column, SmartLink, Text } from "@once-ui-system/core";
import { useEffect, useState } from "react";

type SavedPage = { path: string; title: string };

// What public/sw.js has kept on this device, latest first
async function readSaved(): Promise<SavedPage[]> {
  const cache = await caches.open("reading-pages-v1");
  const pages = await Promise.all(
    (await cache.keys()).map(async (request) => {
      const html = await (await cache.match(request, { ignoreVary: true }))?.text();
      const title = new DOMParser().parseFromString(html ?? "", "text/html").title;
      return { path: new URL(request.url).pathname, title };
    }),
  );
  return pages.filter((page) => page.title && page.path !== "/offline").reverse();
}

export function SavedPages() {
  const [pages, setPages] = useState<SavedPage[]>([]);

  useEffect(() => {
    if ("caches" in window) readSaved().then(setPages, () => {});
  }, []);

  if (pages.length === 0) return null;

  return (
    <Column as="ul" gap="16" horizontal="center">
      {pages.map((page) => (
        <Column as="li" key={page.path} horizontal="center">
          <SmartLink href={page.path}>
            <Text textVariant="heading-strong-m">{page.title}</Text>
          </SmartLink>
        </Column>
      ))}
    </Column>
  );
}
