"use client";

import { blog, substack } from "@/resources";
import type { SubstackPost } from "@/utils/substack";
import { Row, SmartLink, Text } from "@once-ui-system/core";
import { useEffect, useState } from "react";

const count = (number: number, word: string) => `${number} ${word}${number === 1 ? "" : "s"}`;

const defaultStats = (hearts: number, comments: number) =>
  `${[hearts > 0 && count(hearts, "heart"), comments > 0 && count(comments, "comment")]
    .filter(Boolean)
    .join(" · ")} on Substack`;

/** Hearts, comments and a link to the post's Substack copy. Nothing when there is none. */
export function SubstackLine({ slug }: { slug: string }) {
  const [post, setPost] = useState<SubstackPost>();
  const on = substack.display && substack.url !== "";

  useEffect(() => {
    if (!on) return;
    const controller = new AbortController();
    fetch(`/api/substack/${slug}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : undefined))
      .then(setPost)
      .catch(() => {});
    return () => controller.abort();
  }, [on, slug]);

  if (!post) return null;
  const stats = blog.substack?.stats ?? defaultStats;

  return (
    <Row fillWidth horizontal="center" vertical="center" gap="8" wrap>
      {(post.hearts > 0 || post.comments > 0) && (
        <Text textVariant="label-default-s" onBackground="neutral-weak">
          {stats(post.hearts, post.comments)}
        </Text>
      )}
      <SmartLink href={post.url} suffixIcon="arrowUpRight">
        <Text textVariant="label-default-s">
          {post.comments > 0
            ? (blog.substack?.join ?? "Join the discussion on Substack")
            : (blog.substack?.read ?? "Read or discuss on Substack")}
        </Text>
      </SmartLink>
    </Row>
  );
}
