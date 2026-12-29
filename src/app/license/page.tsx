import { baseURL, license, person } from "@/resources";
import { isRouteEnabled } from "@/utils/routes";
import { canonicalAlternates } from "@/utils/seo";
import { Button, Column, Heading, Meta, Row, Schema, Text } from "@once-ui-system/core";
import { notFound } from "next/navigation";

const image = `/api/og/generate?title=${encodeURIComponent(license.title)}`;

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: license.title,
    description: license.description,
    baseURL: baseURL,
    image,
    path: license.path,
    alternates: canonicalAlternates(license.path),
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function License() {
  if (!isRouteEnabled("/license")) notFound();

  return (
    <Column maxWidth="s" paddingTop="24" paddingX="24" gap="32">
      <Schema
        as="webPage"
        baseURL={baseURL}
        title={license.title}
        description={license.description}
        path={license.path}
        image={image}
        author={{
          name: person.name,
          url: `${baseURL}${license.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Heading textVariant="heading-strong-xl">{license.label}</Heading>
      {license.sections.map((section) => (
        <Column as="section" key={section.title} fillWidth gap="12">
          <Heading as="h2" textVariant="heading-strong-l">
            {section.title}
          </Heading>
          <Text textVariant="body-default-m" onBackground="neutral-medium">
            {section.text}
          </Text>
        </Column>
      ))}
      <Column as="section" id="request" fillWidth gap="12">
        <Heading as="h2" textVariant="heading-strong-l">
          {license.request.title}
        </Heading>
        <Text textVariant="body-default-m" onBackground="neutral-medium">
          {license.request.text}
        </Text>
        {person.email && (
          <Row>
            <Button href={`mailto:${person.email}`} prefixIcon="email" variant="secondary" size="m">
              {license.request.button}
            </Button>
          </Row>
        )}
      </Column>
    </Column>
  );
}
