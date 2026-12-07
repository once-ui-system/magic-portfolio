import { Column, Meta, Schema } from "@once-ui-system/core";
import { notFound } from "next/navigation";
import { isRouteEnabled } from "@/utils/routes";
import { home, about, person, baseURL } from "@/resources";
import { canonicalAlternates } from "@/utils/seo";
import { HomeSections } from "@/components/sections/HomeSections";

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: home.title,
    description: home.description,
    baseURL: baseURL,
    path: home.path,
    alternates: canonicalAlternates(home.path),
    image: home.image,
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function Home() {
  if (!isRouteEnabled("/")) notFound();

  return (
    <Column maxWidth="m" gap="80" paddingY="12" horizontal="center" s={{ gap: "64" }}>
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={home.path}
        title={home.title}
        description={home.description}
        image={`/api/og/generate?title=${encodeURIComponent(home.title)}`}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <HomeSections />
    </Column>
  );
}
