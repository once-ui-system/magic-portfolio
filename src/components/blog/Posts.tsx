import { getNumberLabels } from "@/utils/numbering";
import { getPosts } from "@/utils/utils";
import { Grid } from "@once-ui-system/core";
import { ScrollReveal } from "../ScrollReveal";
import Post from "./Post";

interface PostsProps {
  range?: [number] | [number, number];
  columns?: "1" | "2" | "3";
  thumbnail?: boolean;
  direction?: "row" | "column";
  exclude?: string[];
  /** Fade entries in on scroll (features.scrollReveal), for list pages */
  reveal?: boolean;
}

export function Posts({
  range,
  columns = "1",
  thumbnail = false,
  exclude = [],
  direction,
  reveal,
}: PostsProps) {
  let allBlogs = getPosts(["src", "app", "blog", "posts"]);

  // Exclude by slug (exact match)
  if (exclude.length) {
    allBlogs = allBlogs.filter((post) => !exclude.includes(post.slug));
  }

  const sortedBlogs = allBlogs.sort((a, b) => {
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });

  const numbers = getNumberLabels("blog");
  const displayedBlogs = range
    ? sortedBlogs.slice(range[0] - 1, range.length === 2 ? range[1] : sortedBlogs.length)
    : sortedBlogs;

  return (
    <>
      {displayedBlogs.length > 0 && (
        <Grid
          columns={columns}
          s={{ columns: 1, marginBottom: "8" }}
          fillWidth
          marginBottom="40"
          gap="16"
        >
          {displayedBlogs.map((post) => {
            const card = (
              <Post
                key={post.slug}
                post={{ slug: post.slug, metadata: post.metadata }}
                thumbnail={thumbnail}
                direction={direction}
                number={numbers[post.slug]}
              />
            );
            return reveal ? <ScrollReveal key={post.slug}>{card}</ScrollReveal> : card;
          })}
        </Grid>
      )}
    </>
  );
}
