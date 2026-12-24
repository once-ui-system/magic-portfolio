"use client";

import { useState } from "react";
import type { Publication } from "@/lib/content";
import { AuthorList } from "./AuthorList";
import { BibTeX } from "./BibTeX";
import { Icon } from "./Icon";
import styles from "./PublicationItem.module.css";

export function PublicationItem({ publication }: { publication: Publication }) {
  const [open, setOpen] = useState<"summary" | "bibtex" | null>(null);
  const { slug, title, authors, summary, link, venue, rank, format, award, topics, bibtex } =
    publication;

  const toggle = (panel: "summary" | "bibtex") => setOpen(open === panel ? null : panel);
  const panelId = `${slug}-panel`;

  return (
    <article id={slug} className={styles.item}>
      <div>
        <p className={styles.venueName}>{venue}</p>
        {(rank || format) && (
          <p className={styles.rank}>{[rank, format].filter(Boolean).join(", ")}</p>
        )}
      </div>

      <div>
        <h3 className={styles.title}>{link ? <a href={link}>{title}</a> : title}</h3>
        <p className={styles.authors}>
          <AuthorList authors={authors} />
        </p>
        {award && <p className={styles.award}>{award}</p>}
        <ul className={styles.topics} aria-label="Topics">
          {topics.map((topic) => (
            <li key={topic.id}>{topic.label}</li>
          ))}
        </ul>

        <div className={styles.actions}>
          {link && (
            <a href={link} className={styles.action} aria-label={`Read paper: ${title}`}>
              Paper
              <Icon name="arrowUpRight" />
            </a>
          )}
          {summary && (
            <button
              type="button"
              className={styles.action}
              aria-expanded={open === "summary"}
              aria-controls={panelId}
              onClick={() => toggle("summary")}
            >
              Summary
            </button>
          )}
          {bibtex && (
            <button
              type="button"
              className={styles.action}
              aria-expanded={open === "bibtex"}
              aria-controls={panelId}
              onClick={() => toggle("bibtex")}
            >
              BibTeX
            </button>
          )}
        </div>

        <div id={panelId} hidden={!open} className={styles.panel}>
          {open === "summary" && <p>{summary}</p>}
          {open === "bibtex" && <BibTeX source={bibtex} />}
        </div>
      </div>
    </article>
  );
}
