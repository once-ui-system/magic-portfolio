import { person } from "@/resources";
import { LocalTime } from "./LocalTime";
import { SocialLinks } from "./SocialLinks";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.inner}`}>
        <div>
          <p className={styles.name}>{person.name}</p>
          <p className={styles.place}>
            {person.locationreal} <LocalTime timeZone={person.location} />
          </p>
        </div>
        <SocialLinks />
        <p className={styles.legal}>
          © {new Date().getFullYear()} {person.name}
        </p>
      </div>
    </footer>
  );
}
