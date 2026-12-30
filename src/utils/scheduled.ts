import { features } from "@/resources";
import { getPosts, isScheduled } from "@/utils/utils";
import { unstable_cache } from "next/cache";

/** How often pages are rebuilt while something is waiting for its date. */
const SECONDS = 300;

const hasScheduled = () =>
  [
    ["src", "app", "blog", "posts"],
    ["src", "app", "work", "projects"],
  ].some((folder) =>
    getPosts(folder, { includeScheduled: true }).some((post) =>
      isScheduled(post.metadata.publishedAt),
    ),
  );

/**
 * Call while rendering anything that lists posts or projects. With nothing scheduled it does
 * nothing and the page stays fully static. Otherwise the page is regenerated every few minutes,
 * so a scheduled entry shows up after its date without a redeploy.
 */
export async function revalidateWhileScheduled() {
  if (!(features.scheduledPosts ?? true) || !hasScheduled()) return;
  // A cached call with `revalidate` is what gives the route calling it the same interval
  await unstable_cache(async () => true, ["scheduled-posts"], { revalidate: SECONDS })();
}
