import { Column, Line, Row, Text } from "@once-ui-system/core";

interface PostSignoffProps {
  name: string;
  /** "Nº 07" when features.numbering is on */
  number?: string;
}

// Closes a post the way its header opened it: the number and the author, under a small rule
export function PostSignoff({ name, number }: PostSignoffProps) {
  return (
    <Column fillWidth horizontal="center" gap="16" paddingY="24">
      <Row vertical="center" horizontal="center" gap="12" aria-hidden="true">
        <Line width="40" />
        <Row width="4" height="4" radius="full" solid="brand-strong" />
        <Line width="40" />
      </Row>
      <Text textVariant="code-default-xs" onBackground="neutral-weak" align="center">
        {[number, name].filter(Boolean).join(" · ")}
      </Text>
    </Column>
  );
}
