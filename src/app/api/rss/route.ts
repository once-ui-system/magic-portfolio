import { baseURL, blog, person, protectedRoutes } from "@/resources";
import { isProtectedPath } from "@/utils/protectedPath";
import { isRouteEnabled } from "@/utils/routes";
import { revalidateWhileScheduled } from "@/utils/scheduled";
import { getPosts } from "@/utils/utils";
import { NextResponse } from "next/server";

// Built once with the site, like the posts it lists.
export const dynamic = "force-static";

export async function GET() {
  // No feed while the blog is switched off in `routes`.
  if (!isRouteEnabled("/blog") || isProtectedPath(blog.path, protectedRoutes)) {
    return new NextResponse("Not found", { status: 404 });
  }

  await revalidateWhileScheduled();

  // Password-protected posts stay out: their titles and summaries are part of what is locked.
  const posts = getPosts(["src", "app", "blog", "posts"]).filter(
    (post) => !isProtectedPath(`${blog.path}/${post.slug}`, protectedRoutes),
  );

  // Sort posts by date (newest first)
  const sortedPosts = posts.sort((a, b) => {
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });

  // Generate RSS XML
  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${blog.title}</title>
    <link>${baseURL}/blog</link>
    <description>${blog.description}</description>
    <language>${person.locale ?? "en"}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseURL}/api/rss" rel="self" type="application/rss+xml" />
    <managingEditor>${person.email || "noreply@example.com"} (${person.name})</managingEditor>
    <webMaster>${person.email || "noreply@example.com"} (${person.name})</webMaster>
    <image>
      <url>${baseURL}${person.avatar || "/images/avatar.jpg"}</url>
      <title>${blog.title}</title>
      <link>${baseURL}/blog</link>
    </image>
    ${sortedPosts
      .map(
        (post) => `
    <item>
      <title>${post.metadata.title}</title>
      <link>${baseURL}/blog/${post.slug}</link>
      <guid>${baseURL}/blog/${post.slug}</guid>
      <pubDate>${new Date(post.metadata.publishedAt).toUTCString()}</pubDate>
      <description><![CDATA[${post.metadata.summary}]]></description>
      ${post.metadata.image ? `<enclosure url="${baseURL}${post.metadata.image}" type="image/jpeg" />` : ""}
      ${post.metadata.tag ? `<category>${post.metadata.tag}</category>` : ""}
      <author>${person.email || "noreply@example.com"} (${person.name})</author>
    </item>`,
      )
      .join("")}
  </channel>
</rss>`;

  // Return the RSS XML with the appropriate content type
  return new NextResponse(rssXml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
