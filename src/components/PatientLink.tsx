"use client";

import type { AdapterLinkProps } from "@once-ui-system/core";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { type Ref, useSyncExternalStore } from "react";

let settled = false;
const listeners = new Set<() => void>();

function settle() {
  settled = true;
  for (const listener of listeners) listener();
}

/** Calls `settle` once the page has loaded with its pictures and the browser has a quiet moment. */
function waitForPage() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  // Visitors who asked to save data only fetch the pages they reach for
  if (connection?.saveData) return;
  const whenIdle = () => {
    if ("requestIdleCallback" in window) requestIdleCallback(settle, { timeout: 2000 });
    else setTimeout(settle, 500);
  };
  if (document.readyState === "complete") whenIdle();
  else window.addEventListener("load", whenIdle, { once: true });
}

function subscribe(listener: () => void) {
  if (!settled && listeners.size === 0) waitForPage();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * next/link that holds its prefetch until the current page has finished loading, so the pages in
 * the menu don't compete with the first screen's pictures. Until then, a page is fetched when a
 * visitor reaches for its link. Used by every Once UI link and button with an internal `href`
 * (features.patientPrefetch).
 */
export function PatientLink({
  ref,
  href,
  onPointerEnter,
  onTouchStart,
  onFocus,
  ...props
}: AdapterLinkProps & { ref?: Ref<HTMLAnchorElement> }) {
  const router = useRouter();
  const ready = useSyncExternalStore(
    subscribe,
    () => settled,
    () => false,
  );
  const reach = () => {
    if (!ready && href.startsWith("/")) router.prefetch(href);
  };

  return (
    <NextLink
      ref={ref}
      href={href}
      prefetch={ready ? undefined : false}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        reach();
      }}
      onTouchStart={(event) => {
        onTouchStart?.(event);
        reach();
      }}
      onFocus={(event) => {
        onFocus?.(event);
        reach();
      }}
      {...props}
    />
  );
}
