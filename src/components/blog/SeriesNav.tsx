import { ProjectLinkCard } from "@/components/work/ProjectLinkCard";
import { blog } from "@/resources";
import { getSeriesStep } from "@/utils/series";
import { Column, Row, Text } from "@once-ui-system/core";

/** "2 of 5" in a post's series and a card for the next one, at the end of the post. */
export function SeriesNav({ slug }: { slug: string }) {
  const step = getSeriesStep(slug);
  if (!step) return null;
  const labels = blog.seriesLabels;
  const position =
    labels?.position?.(step.position, step.total, step.title) ??
    `${step.position} of ${step.total} in ${step.title}`;

  return (
    <Column as="nav" aria-label={step.title} fillWidth maxWidth="s" gap="8">
      <Row paddingX="8">
        <Text textVariant="label-default-s" onBackground="neutral-weak">
          {position}
        </Text>
      </Row>
      {step.next ? (
        <ProjectLinkCard
          href={`${blog.path}/${step.next.slug}`}
          label={labels?.next ?? "Next in this series"}
          title={step.next.metadata.title}
          image={step.next.metadata.image || undefined}
          icon="arrowRight"
        />
      ) : (
        <Row paddingX="8">
          <Text textVariant="body-default-s" onBackground="neutral-weak">
            {labels?.end ?? "That was the last post in this series."}
          </Text>
        </Row>
      )}
    </Column>
  );
}
