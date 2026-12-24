"use client";

import { Card, Column, Media, Row, Avatar, Text } from "@once-ui-system/core";
import { formatDate } from "@/utils/formatDate";
import { person } from "@/resources";

interface PostProps {
  post: {
    slug: string;
    metadata: { title: string; publishedAt: string; image?: string; tag?: string };
  };
  thumbnail: boolean;
  direction?: "row" | "column";
  /** "Nº 07", from getNumberLabels("blog") */
  number?: string;
}

export default function Post({ post, thumbnail, direction, number }: PostProps) {
  return (
    <Card
      fillWidth
      key={post.slug}
      href={`/blog/${post.slug}`}
      transition="micro-medium"
      direction={direction}
      border="transparent"
      background="transparent"
      padding="4"
      radius="l-4"
      gap={direction === "column" ? undefined : "24"}
      s={{ direction: "column" }}
    >
      {post.metadata.image && thumbnail && (
        <Media
          priority
          sizes="(max-width: 768px) 100vw, 640px"
          border="neutral-alpha-weak"
          cursor="interactive"
          radius="l"
          src={post.metadata.image}
          alt={"Thumbnail of " + post.metadata.title}
          aspectRatio="16 / 9"
        />
      )}
      <Row fillWidth>
        <Column
          maxWidth="28rem"
          paddingY="24"
          paddingX="l"
          gap="20"
          vertical="center"
          s={{ paddingY: "16", paddingX: "16", gap: "12" }}
        >
          <Row gap="24" vertical="center">
            <Row vertical="center" gap="16">
              <Avatar src={person.avatar} size="s" aria-label={person.name} />
              <Text textVariant="label-default-s">{person.name}</Text>
            </Row>
            <Text textVariant="body-default-xs" onBackground="neutral-weak">
              {formatDate(post.metadata.publishedAt, false)}
            </Text>
          </Row>
          <Text textVariant="heading-strong-l" wrap="balance">
            {post.metadata.title}
          </Text>
          {(number || post.metadata.tag) && (
            <Row gap="8" vertical="center">
              {number && (
                <Text textVariant="code-default-s" onBackground="neutral-weak">
                  {number}
                </Text>
              )}
              {number && post.metadata.tag && (
                <Text aria-hidden textVariant="label-default-s" onBackground="neutral-weak">
                  ·
                </Text>
              )}
              {post.metadata.tag && (
                <Text textVariant="label-strong-s" onBackground="neutral-weak">
                  {post.metadata.tag}
                </Text>
              )}
            </Row>
          )}
        </Column>
      </Row>
    </Card>
  );
}
