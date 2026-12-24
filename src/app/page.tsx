import Link from "next/link";
import { BookCover } from "@/components/BookCover";
import { Donation } from "@/components/Donation";
import { FitnessMap } from "@/components/FitnessMap";
import { Icon } from "@/components/Icon";
import { Metrics } from "@/components/Metrics";
import { Portrait } from "@/components/Portrait";
import { PublicationItem } from "@/components/PublicationItem";
import { SocialLinks } from "@/components/SocialLinks";
import { getBooks, getPublications } from "@/lib/content";
import { JsonLd, personSchema } from "@/lib/seo";
import { about, blog, home, person, work } from "@/resources";
import styles from "./page.module.css";

const LATEST = 5;

export default function Home() {
  const latest = getPublications().slice(0, LATEST);

  return (
    <>
      <JsonLd data={personSchema} />

      <section className={styles.hero}>
        <div className={`wrap ${styles.heroText}`}>
          <h1 className={`display ${styles.headline}`}>{home.headline}</h1>
          <p className={`lead ${styles.subline}`}>{home.subline}</p>
          <div className={styles.buttons}>
            <Link href={work.path} className="button">
              {work.label}
            </Link>
            <Link href={about.path} className="button button-quiet">
              About me
            </Link>
          </div>
        </div>
        <FitnessMap />
      </section>

      <section className={`wrap ${styles.identity}`}>
        <Portrait />
        <div className={styles.identityText}>
          <h2 className={styles.name}>{person.name}</h2>
          <p className="lead">{person.role}</p>
          <SocialLinks />
          <Metrics />
        </div>
      </section>

      <div className="wrap">
        <section className="section">
          <div className="section-head">
            <h2 className="title">Latest publications</h2>
            {work.topicGroups.map((group) => (
              <div key={group.label} className={styles.topics}>
                <h3>{group.label}</h3>
                <ul>
                  {group.topics.map((topic) => (
                    <li key={topic.id}>
                      <Link href={`${work.path}?topic=${topic.id}`}>{topic.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div>
            {latest.map((paper) => (
              <PublicationItem key={paper.slug} publication={paper} />
            ))}
            <Link href={work.path} className={`button button-quiet ${styles.more}`}>
              All publications
              <Icon name="arrowRight" />
            </Link>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2 className="title">{blog.label.trim()}</h2>
          </div>
          <ul className={styles.books}>
            {getBooks().map((book) => (
              <li key={book.slug}>
                <Link href={`${blog.path}/${book.slug}`} className={styles.book}>
                  <BookCover book={book} />
                  <h3 lang="vi">{book.title}</h3>
                  <p>{book.year}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Donation />
    </>
  );
}
