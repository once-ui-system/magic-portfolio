import { Column, Row, Text } from "@once-ui-system/core";
import type { ReactNode } from "react";

interface FigureProps {
  caption: ReactNode;
  /** Buttons under the drawing */
  controls?: ReactNode;
  children: ReactNode;
}

// The frame interactive figures in a post share
export function Figure({ caption, controls, children }: FigureProps) {
  return (
    <Column as="figure" fillWidth marginX="0" marginTop="16" marginBottom="32" gap="12">
      <Column
        fillWidth
        background="surface"
        border="neutral-alpha-weak"
        radius="l"
        overflow="hidden"
      >
        {children}
        {controls && (
          <Row fillWidth padding="12" gap="8" wrap vertical="center" borderTop="neutral-alpha-weak">
            {controls}
          </Row>
        )}
      </Column>
      <Text
        as="figcaption"
        textVariant="body-default-s"
        onBackground="neutral-weak"
        align="center"
        wrap="balance"
      >
        {caption}
      </Text>
    </Column>
  );
}
