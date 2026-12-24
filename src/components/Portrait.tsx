import Image from "next/image";
import { person } from "@/resources";
import styles from "./Portrait.module.css";

export function Portrait({ priority = false }: { priority?: boolean }) {
  return (
    <div className={styles.frame}>
      <Image
        src={person.avatar}
        alt={`Portrait of ${person.name}`}
        fill
        priority={priority}
        sizes="20rem"
        className={styles.photo}
      />
    </div>
  );
}
