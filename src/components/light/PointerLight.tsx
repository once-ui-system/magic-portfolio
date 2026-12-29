"use client";

import { features } from "@/resources";
import type { PointerEvent, ReactNode } from "react";
import styles from "./PointerLight.module.scss";

interface PointerLightProps {
  /** The picture has slide indicators under it, which the lit edge leaves out */
  indicators?: boolean;
  children: ReactNode;
}

/**
 * features.pointerLight: a lamp behind a picture in the brand colour. It follows the mouse and catches
 * the nearest edge. Touch screens have no pointer to follow, so there it glows gently.
 */
export function PointerLight({ indicators, children }: PointerLightProps) {
  if (!features.pointerLight) return children;

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    // With reduced motion the light stays in the middle
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${Math.round(event.clientX - box.left)}px`);
    event.currentTarget.style.setProperty("--y", `${Math.round(event.clientY - box.top)}px`);
  };

  return (
    <div className={styles.lit} data-indicators={indicators || undefined} onPointerMove={follow}>
      {children}
    </div>
  );
}
