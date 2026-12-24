import styles from "./AuthorList.module.css";

const OWNER = /(Ho Viet Duc Luong|Duc-Luong Ho-Viet|Hồ Viết Đức Lương)/;

/** Author line with the site owner's name marked. */
export function AuthorList({ authors }: { authors: string }) {
  return authors
    .split(OWNER)
    .map((part, index) =>
      OWNER.test(part) ? (
        <strong key={index} className={styles.owner}>
          {part}
        </strong>
      ) : (
        part
      ),
    );
}
