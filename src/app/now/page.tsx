import { baseURL, now, person } from "@/resources";
import { formatDate } from "@/utils/formatDate";
import { isRouteEnabled } from "@/utils/routes";
import { canonicalAlternates } from "@/utils/seo";
import { Column, Heading, Line, Meta, Schema, SmartLink, Text } from "@once-ui-system/core";
import { notFound } from "next/navigation";

const image = `/api/og/generate?title=${encodeURIComponent(now.title)}`;

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: now.title,
    description: now.description,
    baseURL: baseURL,
    image,
    path: now.path,
    alternates: canonicalAlternates(now.path),
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function Now() {
  if (!isRouteEnabled("/now")) notFound();

  const sections = now.sections.filter((section) => section.items.length > 0);

  return (
    <Column maxWidth="s" paddingTop="24" gap="32">
      <Schema
        as="webPage"
        baseURL={baseURL}
        title={now.title}
        description={now.description}
        path={now.path}
        image={image}
        author={{
          name: person.name,
          url: `${baseURL}${now.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Column fillWidth gap="8" paddingX="24">
        <Heading textVariant="heading-strong-xl">{now.label}</Heading>
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          {now.updatedLabel ?? "Last updated"}{" "}
          <time dateTime={now.updatedAt}>{formatDate(now.updatedAt)}</time>
        </Text>
      </Column>
      {now.intro && (
        <Column fillWidth paddingX="24">
          <Text textVariant="body-default-l" onBackground="neutral-medium">
            {now.intro}
          </Text>
        </Column>
      )}
      {sections.map((section) => (
        <Column as="section" key={section.title} fillWidth gap="16" paddingX="24">
          <Line background="neutral-alpha-weak" />
          <Heading as="h2" textVariant="heading-strong-l">
            {section.title}
          </Heading>
          {section.items.map((item) => (
            <Column key={item.text} fillWidth gap="4">
              <Text textVariant="body-default-m">
                {item.href ? <SmartLink href={item.href}>{item.text}</SmartLink> : item.text}
              </Text>
              {item.note && (
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  {item.note}
                </Text>
              )}
            </Column>
          ))}
        </Column>
      ))}
    </Column>
  );
}
