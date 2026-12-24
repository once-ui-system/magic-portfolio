import type { ReactNode } from "react";
import Image from "next/image";
import ProtectedPeople from "@/components/ProtectedPeople";
import { Icon } from "@/components/Icon";
import { Metrics } from "@/components/Metrics";
import { Portrait } from "@/components/Portrait";
import { SocialLinks } from "@/components/SocialLinks";
import { TableOfContents } from "@/components/TableOfContents";
import { JsonLd, pageMetadata, personSchema } from "@/lib/seo";
import { about, person } from "@/resources";
import styles from "./page.module.css";

export const metadata = pageMetadata(about);

const { intro, researchInterests, work, studies, technical, trainingMaterials, students, enemies } =
  about;

/** The page and its table of contents are both drawn from this list. */
const sections: { id: string; title: string; display: boolean; body: ReactNode }[] = [
  {
    id: "introduction",
    title: intro.title,
    display: intro.display,
    body: (
      <div className={styles.bio}>
        <p className="lead">{intro.description}</p>
        {researchInterests.display && (
          <div>
            <h3 className={styles.itemTitle}>{researchInterests.title}</h3>
            <ul className={styles.interests}>
              {researchInterests.topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    ),
  },
  {
    id: "work-experience",
    title: work.title,
    display: work.display,
    body: (
      <ol className={styles.timeline}>
        {work.experiences.map((job) => (
          <li key={job.company}>
            <p className={styles.when}>{job.timeframe}</p>
            <div>
              <h3 className={styles.itemTitle}>{job.role}</h3>
              <p>{job.company}</p>
              <ul className={styles.notes}>
                {job.achievements.map((achievement, index) => (
                  <li key={index}>{achievement}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    ),
  },
  {
    id: "studies",
    title: studies.title,
    display: studies.display,
    body: (
      <ol className={styles.stack}>
        {studies.institutions.map((school, index) => (
          <li key={index}>
            <h3 className={styles.itemTitle}>{school.name}</h3>
            <p className="muted">{school.description}</p>
          </li>
        ))}
      </ol>
    ),
  },
  {
    id: "courses",
    title: technical.title,
    display: technical.display,
    body: (
      <ul className={styles.courses}>
        {technical.skills.map((course) => (
          <li key={course.title}>
            <h3 className={styles.itemTitle}>{course.title}</h3>
            <p className="muted small">{course.description}</p>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "training-materials",
    title: trainingMaterials.title,
    display: trainingMaterials.display,
    body: (
      <ul className={styles.materials}>
        {trainingMaterials.items.map((item) => (
          <li key={item.title}>
            <a href={item.link}>
              <div>
                <h3 className={styles.itemTitle}>{item.title}</h3>
                <p className="muted small">{item.description}</p>
              </div>
              <Icon name="arrowUpRight" className={styles.arrow} />
            </a>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "research-group",
    title: students.title,
    display: students.display && students.people.length > 0,
    body: (
      <ul className={styles.people}>
        {students.people.map((student) => (
          <li key={student.name}>
            <div className={styles.photo}>
              <Image src={student.avatar} alt={student.name} fill sizes="10rem" />
            </div>
            <h3 className={styles.itemTitle}>{student.name}</h3>
            <p className="muted small">{student.description}</p>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "enemies",
    title: enemies.title,
    display: enemies.display,
    body: <ProtectedPeople endpoint="/api/enemies" />,
  },
];

export default function About() {
  const shown = sections.filter((section) => section.display);

  return (
    <div className={`wrap ${styles.page}`}>
      <JsonLd data={personSchema} />

      <div className={styles.portrait}>
        <Portrait priority />
      </div>

      <header className={styles.intro}>
        <h1 className="display">{person.name}</h1>
        <p className="lead">{person.role}</p>
        <SocialLinks />
        <p className={`small ${styles.facts}`}>
          {person.locationreal}
          {person.languages.length > 0 && <>. Speaks {person.languages.join(" and ")}.</>}
        </p>
        <Metrics />
      </header>

      <div className={styles.contents}>
        <TableOfContents entries={shown.map(({ id, title }) => ({ id, title }))} />
      </div>

      <div className={styles.sections}>
        {shown.map(({ id, title, body }) => (
          <section key={id} id={id}>
            <h2 className="title">{title}</h2>
            {body}
          </section>
        ))}
      </div>
    </div>
  );
}
