"use client";

import { useEffect, useState } from "react";
import styles from "./TableOfContents.module.css";

type Entry = { id: string; title: string };

/** Distance from the top of the window at which a section counts as being read. */
const READING_LINE = 180;

export function TableOfContents({ entries }: { entries: Entry[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
      const passed = entries.filter(
        ({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? 0) <= READING_LINE,
      );
      setCurrent((atEnd ? entries : passed).at(-1)?.id ?? null);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [entries]);

  return (
    <nav className={styles.card} aria-labelledby="contents-title">
      <h2 id="contents-title" className={styles.title}>
        On this page
      </h2>
      <ol className={styles.list}>
        {entries.map(({ id, title }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === current ? "location" : undefined}>
              {title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
