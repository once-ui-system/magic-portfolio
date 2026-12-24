"use client";

import { useEffect, useMemo, useState } from "react";
import type { Publication, Topic } from "@/lib/content";
import { Icon } from "./Icon";
import { PublicationItem } from "./PublicationItem";
import styles from "./PublicationBrowser.module.css";

type Filters = { topics: string[]; type: string; query: string };

const EMPTY: Filters = { topics: [], type: "", query: "" };
const TYPES = [
  { id: "", label: "All" },
  { id: "journal", label: "Journals" },
  { id: "conference", label: "Conferences" },
];

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

const hasTopic = (paper: Publication, id: string) => paper.topics.some((topic) => topic.id === id);

/** A paper has to carry every selected topic, so each extra topic narrows the list. */
function matches(paper: Publication, { topics, type, query }: Filters) {
  if (!topics.every((id) => hasTopic(paper, id))) return false;
  if (type && paper.type !== type) return false;

  const labels = paper.topics.map((topic) => topic.label);
  const haystack = normalize(
    [paper.title, paper.authors, paper.venue, paper.rank, ...labels].join(" "),
  );
  return normalize(query)
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

type Props = {
  title: string;
  description: string;
  publications: Publication[];
  topicGroups: { label: string; topics: Topic[] }[];
};

export function PublicationBrowser({ title, description, publications, topicGroups }: Props) {
  const [filters, setFilters] = useState(EMPTY);

  // Filters live in the address bar, so a filtered view can be shared as a link.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const known = topicGroups.flatMap((group) => group.topics.map((topic) => topic.id));
    setFilters({
      topics: params.getAll("topic").filter((id) => known.includes(id)),
      type: params.get("type") ?? "",
      query: params.get("q") ?? "",
    });
  }, [topicGroups]);

  const update = (change: Partial<Filters>) => {
    const next = { ...filters, ...change };
    setFilters(next);

    const params = new URLSearchParams(next.topics.map((id) => ["topic", id]));
    if (next.type) params.set("type", next.type);
    if (next.query) params.set("q", next.query);
    const search = params.toString();
    window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
  };

  const toggleTopic = (id: string) =>
    update({
      topics: filters.topics.includes(id)
        ? filters.topics.filter((topic) => topic !== id)
        : [...filters.topics, id],
    });

  const visible = useMemo(
    () => publications.filter((paper) => matches(paper, filters)),
    [publications, filters],
  );
  const years = [...new Set(visible.map((paper) => paper.year))];
  const isFiltered = filters.topics.length > 0 || filters.type !== "" || filters.query !== "";

  return (
    <div className="wrap">
      <header className={styles.heading}>
        <h1 className="display">{title}</h1>
        <p className="lead">{description}</p>
      </header>

      <div className={styles.filters}>
        {topicGroups.map((group) => (
          <div key={group.label} className={styles.row} role="group" aria-label={group.label}>
            <p className={styles.label}>{group.label}</p>
            <div className={styles.topics}>
              {group.topics.map(({ id, label }) => {
                const selected = filters.topics.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    className={styles.topic}
                    aria-pressed={selected}
                    // Off when no paper in the current list has it, so a click never ends in an empty page.
                    disabled={!selected && !visible.some((paper) => hasTopic(paper, id))}
                    onClick={() => toggleTopic(id)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className={styles.row}>
          <p className={styles.label}>Published in</p>
          <div className={styles.secondary}>
            <div className={styles.types} role="group" aria-label="Publication type">
              {TYPES.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  className={styles.type}
                  aria-pressed={filters.type === type.id}
                  onClick={() => update({ type: type.id })}
                >
                  {type.label}
                </button>
              ))}
            </div>
            <label className={styles.search}>
              <Icon name="search" />
              <span className="visually-hidden">Search publications</span>
              <input
                type="search"
                placeholder="Title, author or venue"
                value={filters.query}
                onChange={(event) => update({ query: event.target.value })}
              />
            </label>
            <button
              type="button"
              className={`link ${styles.clear}`}
              data-hidden={!isFiltered || undefined}
              onClick={() => update(EMPTY)}
            >
              Clear filters
            </button>
          </div>
        </div>
      </div>

      <p className="visually-hidden" aria-live="polite">
        {isFiltered && visible.length > 0 && "The list has been filtered."}
      </p>

      <div className={styles.list}>
        {visible.length === 0 && (
          <p className={styles.empty}>No papers match. Try another word or clear the filters.</p>
        )}
        {years.map((year) => (
          <section key={year} className={styles.group} aria-labelledby={`year-${year}`}>
            <h2 id={`year-${year}`} className={styles.year}>
              {year}
            </h2>
            <div>
              {visible
                .filter((paper) => paper.year === year)
                .map((paper) => (
                  <PublicationItem key={paper.slug} publication={paper} />
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
