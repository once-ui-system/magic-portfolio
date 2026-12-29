import { baseURL, person, releases } from "@/resources";
import { formatDate } from "@/utils/formatDate";
import { getLatestReleases } from "@/utils/releases";
import { isRouteEnabled } from "@/utils/routes";
import { canonicalAlternates } from "@/utils/seo";
import { Column, Heading, Line, Meta, Row, Schema, SmartLink, Text } from "@once-ui-system/core";
import { notFound } from "next/navigation";

const image = `/api/og/generate?title=${encodeURIComponent(releases.title)}`;

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: releases.title,
    description: releases.description,
    baseURL: baseURL,
    image,
    path: releases.path,
    alternates: canonicalAlternates(releases.path),
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default async function Releases() {
  if (!isRouteEnabled("/releases")) notFound();

  const list = await getLatestReleases(releases.repos, releases.limit ?? 10);

  return (
    <Column maxWidth="s" paddingTop="24" gap="24">
      <Schema
        as="webPage"
        baseURL={baseURL}
        title={releases.title}
        description={releases.description}
        path={releases.path}
        image={image}
        author={{
          name: person.name,
          url: `${baseURL}${releases.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Row paddingX="24">
        <Heading textVariant="heading-strong-xl">{releases.label}</Heading>
      </Row>
      {list.length === 0 && (
        <Row paddingX="24">
          <Text onBackground="neutral-weak">
            {releases.empty ?? "No releases to show right now."}
          </Text>
        </Row>
      )}
      {list.map((release) => (
        <Column key={release.url} fillWidth gap="16" paddingX="24">
          <Line background="neutral-alpha-weak" />
          <Column gap="4">
            <Text textVariant="heading-strong-m">
              <SmartLink href={release.url}>
                {release.repo.split("/")[1]} {release.name}
              </SmartLink>
            </Text>
            <Text textVariant="body-default-xs" onBackground="neutral-weak">
              <time dateTime={release.publishedAt}>{formatDate(release.publishedAt)}</time>
            </Text>
          </Column>
        </Column>
      ))}
    </Column>
  );
}
