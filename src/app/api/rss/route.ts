import { getBooks } from '@/lib/content';
import { baseURL, blog, person } from '@/resources';
import { NextResponse } from 'next/server';

export const dynamic = 'force-static';

export async function GET() {
  const books = getBooks();

  // Generate RSS XML
  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${blog.title}</title>
    <link>${baseURL}/blog</link>
    <description>${blog.description}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseURL}/api/rss" rel="self" type="application/rss+xml" />
    <managingEditor>${person.email || 'noreply@example.com'} (${person.name})</managingEditor>
    <webMaster>${person.email || 'noreply@example.com'} (${person.name})</webMaster>
    <image>
      <url>${baseURL}${person.avatar || '/images/avatar.jpg'}</url>
      <title>${blog.title}</title>
      <link>${baseURL}/blog</link>
    </image>
    ${books.map(book => `
    <item>
      <title>${book.title}</title>
      <link>${baseURL}/blog/${book.slug}</link>
      <guid>${baseURL}/blog/${book.slug}</guid>
      <pubDate>${new Date(book.publishedAt).toUTCString()}</pubDate>
      <description><![CDATA[${book.tag}]]></description>
      ${book.image ? `<enclosure url="${baseURL}${book.image}" type="image/jpeg" />` : ''}
      ${book.tag ? `<category>${book.tag}</category>` : ''}
      <author>${person.email || 'noreply@example.com'} (${person.name})</author>
    </item>`).join('')}
  </channel>
</rss>`;

  // Return the RSS XML with the appropriate content type
  return new NextResponse(rssXml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
