import { AskPanel } from "@/components/AskPanel";
import { ask, baseURL, person } from "@/resources";
import { isRouteEnabled } from "@/utils/routes";
import { canonicalAlternates } from "@/utils/seo";
import { Column, Heading, Meta, Schema, Text } from "@once-ui-system/core";
import { notFound } from "next/navigation";

const image = `/api/og/generate?title=${encodeURIComponent(ask.title)}`;

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: ask.title,
    description: ask.description,
    baseURL: baseURL,
    image,
    path: ask.path,
    alternates: canonicalAlternates(ask.path),
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function Ask() {
  if (!isRouteEnabled("/ask")) notFound();

  return (
    <Column maxWidth="s" paddingTop="24" paddingX="24" gap="24">
      <Schema
        as="webPage"
        baseURL={baseURL}
        title={ask.title}
        description={ask.description}
        path={ask.path}
        image={image}
        author={{
          name: person.name,
          url: `${baseURL}${ask.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Column gap="8">
        <Heading textVariant="heading-strong-xl">{ask.label}</Heading>
        <Text onBackground="neutral-weak">{ask.description}</Text>
      </Column>
      <AskPanel />
    </Column>
  );
}
