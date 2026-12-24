"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Header.module.css";

type Props = {
  name: string;
  pages: { path: string; label: string }[];
};

export function Header({ name, pages }: Props) {
  const pathname = usePathname() ?? "/";

  return (
    <header className={styles.header}>
      <div className={`wrap ${styles.bar}`}>
        <Link href="/" className={styles.name}>
          {name}
        </Link>
        <nav aria-label="Main" className={styles.nav}>
          {pages.map((page) => (
            <Link
              key={page.path}
              href={page.path}
              className={styles.item}
              aria-current={pathname.startsWith(page.path) ? "page" : undefined}
            >
              {page.label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
