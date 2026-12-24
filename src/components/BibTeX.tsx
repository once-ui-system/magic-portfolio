"use client";

import { useState } from "react";
import styles from "./BibTeX.module.css";

export function BibTeX({ source }: { source: string }) {
  const [status, setStatus] = useState("Copy");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setStatus("Copied");
    } catch {
      setStatus("Select the text to copy it");
    }
    setTimeout(() => setStatus("Copy"), 2400);
  };

  return (
    <div className={styles.box}>
      <button type="button" className={styles.copy} onClick={copy} aria-live="polite">
        {status}
      </button>
      <pre className={styles.code}>{source}</pre>
    </div>
  );
}
