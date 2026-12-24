import Image from "next/image";
import { getImageSize } from "@/lib/images";
import { newsletter } from "@/resources";
import styles from "./Donation.module.css";

export function Donation() {
  if (!newsletter.display) return null;

  return (
    <section className={styles.band} aria-labelledby="donate">
      <div className={`wrap ${styles.inner}`}>
        <div className={styles.text}>
          <h2 id="donate" className="title">
            {newsletter.title}
          </h2>
          <p>{newsletter.description}</p>
          <p className={styles.account}>{newsletter.account}</p>
        </div>
        <Image
          src={newsletter.qr.src}
          alt={newsletter.qr.alt}
          {...getImageSize(newsletter.qr.src)}
          sizes="20rem"
          className={styles.qr}
        />
      </div>
    </section>
  );
}
