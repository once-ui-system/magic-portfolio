import type { Metadata } from "next";
import { baseURL, person } from "@/resources";

type PageMeta = {
  title: string;
  description: string;
  path: string;
  image?: string;
};

export function pageMetadata({ title, description, path, image }: PageMeta): Metadata {
  const images = [image ?? `/api/og/generate?title=${encodeURIComponent(title)}`];

  return {
    metadataBase: new URL(baseURL),
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, images, type: "website" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export const personSchema = {
  "@type": "Person",
  name: person.name,
  jobTitle: person.role,
  email: person.email,
  url: baseURL,
  image: `${baseURL}${person.avatar}`,
};

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data });

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}
