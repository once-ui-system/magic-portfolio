import Image from "next/image";
import type { Book } from "@/lib/content";
import styles from "./BookCover.module.css";

export function BookCover({ book, priority }: { book: Book; priority?: boolean }) {
  return (
    <div className={styles.cover}>
      <Image
        src={book.image}
        alt={`Bìa sách ${book.title}`}
        lang="vi"
        fill
        priority={priority}
        sizes="(max-width: 48rem) 45vw, 18rem"
      />
    </div>
  );
}
