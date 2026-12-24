import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorList } from "@/components/AuthorList";
import { BookCover } from "@/components/BookCover";
import { Icon } from "@/components/Icon";
import { Mdx } from "@/components/Mdx";
import { getBook, getBooks } from "@/lib/content";
import { formatMonth } from "@/lib/formatDate";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { baseURL, blog } from "@/resources";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getBooks().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = getBook((await params).slug);
  if (!book) return {};

  return pageMetadata({
    title: book.title,
    description: book.tag,
    path: `${blog.path}/${book.slug}`,
    image: book.image,
  });
}

export default async function BookPage({ params }: Props) {
  const book = getBook((await params).slug);
  if (!book) notFound();

  return (
    <article className={`wrap ${styles.page}`}>
      <JsonLd
        data={{
          "@type": "Book",
          name: book.title,
          author: book.authors.split(", ").map((name) => ({ "@type": "Person", name })),
          datePublished: book.publishedAt,
          image: `${baseURL}${book.image}`,
          inLanguage: "vi",
          url: `${baseURL}${blog.path}/${book.slug}`,
        }}
      />
      <Link href={blog.path} className={styles.back}>
        <Icon name="arrowLeft" />
        {blog.label.trim()}
      </Link>

      <div className={styles.body}>
        <aside className={styles.aside}>
          <BookCover book={book} priority />
          {book.link && (
            <a href={book.link} className="button">
              Buy the book
              <Icon name="arrowUpRight" />
            </a>
          )}
        </aside>

        <div className={styles.main}>
          <h1 className={styles.title} lang="vi">
            {book.title}
          </h1>
          <p className="lead">{book.tag}</p>
          <p className={`muted ${styles.authors}`}>
            <AuthorList authors={book.authors} />
            <br />
            {formatMonth(book.publishedAt)}
          </p>
          <Mdx source={book.content} lang="vi" />
        </div>
      </div>
    </article>
  );
}
