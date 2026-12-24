import { about } from "@/resources";
import styles from "./Metrics.module.css";

export function Metrics() {
  if (!about.metrics.display) return null;

  return (
    <dl className={styles.metrics}>
      {about.metrics.items.map((metric) => (
        <div key={metric.label}>
          <dt>{metric.label}</dt>
          <dd>{metric.value}</dd>
        </div>
      ))}
    </dl>
  );
}
