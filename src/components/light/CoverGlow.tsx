import { features } from "@/resources";
import { getCoverColor } from "@/utils/coverColor";
import type { CSSProperties } from "react";
import styles from "./CoverGlow.module.scss";

/**
 * features.coverGlow: lights a post or project in the colour of its cover. Returns the wash for the
 * top of the page and the props that make the cover itself glow. Both are empty when the feature is
 * off or the cover has no colour to give.
 */
export async function getCoverGlow(image?: string) {
  const color = features.coverGlow ? await getCoverColor(image) : undefined;
  if (!color) return { wash: null, cover: {} };
  const style = { "--cover-light": color } as CSSProperties;
  return {
    wash: <div className={styles.wash} style={style} aria-hidden="true" />,
    cover: { className: styles.cover, style },
  };
}
