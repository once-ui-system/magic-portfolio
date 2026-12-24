import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorList } from "@/components/AuthorList";
import { BibTeX } from "@/components/BibTeX";
import { Icon } from "@/components/Icon";
import { Mdx } from "@/components/Mdx";
import { getPublication, getPublications } from "@/lib/content";
import { formatMonth } from "@/lib/formatDate";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { baseURL, work } from "@/resources";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPublications().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const paper = getPublication((await params).slug);
  if (!paper) return {};

  return pageMetadata({
    title: paper.title,
    description: paper.summary,
    path: `${work.path}/${paper.slug}`,
  });
}

export default async function Paper({ params }: Props) {
  const paper = getPublication((await params).slug);
  if (!paper) notFound();

  const facts = [paper.rank, paper.format, formatMonth(paper.publishedAt)].filter(Boolean);

  return (
    <article className={`wrap ${styles.page}`}>
      <JsonLd
        data={{
          "@type": "ScholarlyArticle",
          headline: paper.title,
          abstract: paper.summary,
          datePublished: paper.publishedAt,
          author: paper.authors.split(/,\s*(?:and\s+)?|\s+and\s+/).map((name) => ({
            "@type": "Person",
            name,
          })),
          isPartOf: { "@type": "PublicationIssue", name: paper.venue },
          url: `${baseURL}${work.path}/${paper.slug}`,
          keywords: paper.topics.map((topic) => topic.label),
          ...(paper.link && { sameAs: paper.link }),
        }}
      />
      <Link href={work.path} className={styles.back}>
        <Icon name="arrowLeft" />
        {work.label}
      </Link>

      <header>
        <h1 className={styles.title}>{paper.title}</h1>
        <p className={`lead ${styles.authors}`}>
          <AuthorList authors={paper.authors} />
        </p>
      </header>

      <div className={styles.body}>
        <dl className={styles.facts}>
          <div>
            <dt>Published in</dt>
            <dd>
              <b>{paper.venue}</b>
              <br />
              {facts.join(", ")}
            </dd>
          </div>
          {paper.topics.length > 0 && (
            <div>
              <dt>Topics</dt>
              {paper.topics.map((topic) => (
                <dd key={topic.id}>
                  <Link href={`${work.path}?topic=${topic.id}`} className={styles.topic}>
                    {topic.label}
                  </Link>
                </dd>
              ))}
            </div>
          )}
          {paper.award && (
            <div>
              <dt>Award</dt>
              <dd>{paper.award}</dd>
            </div>
          )}
        </dl>

        <div className={styles.main}>
          <p>{paper.summary}</p>
          {paper.content && <Mdx source={paper.content} />}
          {paper.link && (
            <a href={paper.link} className="button">
              Read the paper
              <Icon name="arrowUpRight" />
            </a>
          )}
          {paper.bibtex && <BibTeX source={paper.bibtex} />}
        </div>
      </div>
    </article>
  );
}
