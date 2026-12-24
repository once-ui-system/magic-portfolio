import { social } from "@/resources";
import { Icon } from "./Icon";
import styles from "./SocialLinks.module.css";

export function SocialLinks() {
  return (
    <ul className={styles.list}>
      {social.map((item) => (
        <li key={item.name}>
          <a href={item.link} className={styles.item}>
            <Icon name={item.icon} className={styles.icon} />
            {item.name}
          </a>
        </li>
      ))}
    </ul>
  );
}
