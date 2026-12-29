"use client";

import { features } from "@/resources";
import { type ReactNode, type TransitionEvent, useLayoutEffect, useRef } from "react";
import styles from "./ScrollReveal.module.scss";

/**
 * features.scrollReveal: fades a block in as it scrolls into view. The server sends it visible and
 * only a running script hides it, and only while it is still below the screen. Without JavaScript,
 * or with reduced motion, nothing is ever hidden.
 */
export function ScrollReveal({ children }: { children: ReactNode }) {
  if (!features.scrollReveal) return children;
  return <Reveal>{children}</Reveal>;
}

function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // What is already on screen (or above it) stays as it is
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    element.dataset.reveal = "wait";
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also when it was jumped past: scrolling back up must not find a hole
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        element.dataset.reveal = "in";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.reveal;
    };
  }, []);

  // Leaves no transform behind, which would trap anything fixed inside
  const settle = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target === ref.current && event.propertyName === "transform") {
      delete event.currentTarget.dataset.reveal;
    }
  };

  return (
    <div ref={ref} className={styles.reveal} onTransitionEnd={settle}>
      {children}
    </div>
  );
}
