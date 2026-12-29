"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** features.homeColumnsFooter: one footer on the home page, another everywhere else. */
export function FooterByPage({ home, inner }: { home: ReactNode; inner: ReactNode }) {
  return usePathname() === "/" ? home : inner;
}
