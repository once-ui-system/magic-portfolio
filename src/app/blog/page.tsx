import Link from "next/link";
import { AuthorList } from "@/components/AuthorList";
import { BookCover } from "@/components/BookCover";
import { Donation } from "@/components/Donation";
import { Icon } from "@/components/Icon";
import { getBooks } from "@/lib/content";
import { formatMonth } from "@/lib/formatDate";
import { pageMetadata } from "@/lib/seo";
import { blog } from "@/resources";
import styles from "./page.module.css";

export const metadata = pageMetadata(blog);

export default function Books() {
  return (
    <>
      <div className={`wrap ${styles.page}`}>
        <h1 className="display">{blog.title}</h1>
        <ul className={styles.list}>
          {getBooks().map((book, index) => {
            const href = `${blog.path}/${book.slug}`;

            return (
              <li key={book.slug} className={styles.book}>
                <Link href={href} tabIndex={-1} aria-hidden>
                  <BookCover book={book} priority={index < 2} />
                </Link>
                <div>
                  <h2 className={styles.title} lang="vi">
                    <Link href={href}>{book.title}</Link>
                  </h2>
                  <p className={styles.meta}>{book.tag}</p>
                  <p className="muted small">
                    <AuthorList authors={book.authors} />
                  </p>
                  <p className={styles.date}>{formatMonth(book.publishedAt)}</p>
                  <p className={styles.actions}>
                    <Link href={href} className="link">
                      About the book
                    </Link>
                    {book.link && (
                      <a href={book.link} className={styles.buy}>
                        Buy
                        <Icon name="arrowUpRight" />
                      </a>
                    )}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <Donation />
    </>
  );
}
