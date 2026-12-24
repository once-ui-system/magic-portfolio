"use client";

import { Icon } from "./Icon";
import styles from "./ThemeToggle.module.css";

export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("data-theme", next);
  };

  // Both icons are rendered and CSS shows the right one, so nothing flickers on load.
  return (
    <button type="button" className={styles.toggle} onClick={toggle} aria-label="Switch between light and dark theme">
      <Icon name="moon" className={styles.moon} />
      <Icon name="sun" className={styles.sun} />
    </button>
  );
}
