import { Mask, Row, Text } from "@once-ui-system/core";
import type { CSSProperties } from "react";
import styles from "./FooterWordmark.module.scss";

// A large faint word across the foot of the page, with a stronger copy showing around the cursor
export function FooterWordmark({ text }: { text: string }) {
  // Sized from the width it has and the length of the word, so a long name still fits
  const type: CSSProperties = {
    fontSize: `min(16rem, ${Math.floor(170 / Math.max(text.length, 4))}cqi)`,
    lineHeight: 1,
    whiteSpace: "nowrap",
    userSelect: "none",
  };

  return (
    <Row
      fillWidth
      horizontal="center"
      overflow="hidden"
      position="relative"
      aria-hidden="true"
      className={styles.wordmark}
    >
      <Text
        textVariant="display-strong-xl"
        style={{ ...type, color: "var(--neutral-alpha-weak)" }}
      >
        {text}
      </Text>
      <Row className={styles.reveal} position="absolute" top="0" left="0" fill>
        <Mask cursor radius="20rem">
          <Row fillWidth horizontal="center">
            <Text
              textVariant="display-strong-xl"
              style={{ ...type, color: "var(--neutral-alpha-strong)" }}
            >
              {text}
            </Text>
          </Row>
        </Mask>
      </Row>
    </Row>
  );
}
