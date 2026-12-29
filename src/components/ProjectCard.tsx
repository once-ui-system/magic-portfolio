"use client";

import {
  AvatarGroup,
  Carousel,
  Column,
  Flex,
  Heading,
  SmartLink,
  Text,
} from "@once-ui-system/core";
import { PointerLight } from "./light/PointerLight";
import { ProjectStory, type StoryPanel } from "./work/ProjectStory";

interface ProjectCardProps {
  href: string;
  priority?: boolean;
  images: string[];
  title: string;
  /** Whether the project has a case study page to link to. */
  hasContent: boolean;
  description: string;
  avatars: { src: string; "aria-label"?: string }[];
  link: string;
  /** "Nº 07", from getNumberLabels("work") */
  number?: string;
  /** A still cover and the three panels it turns into on scroll, in place of the carousel. */
  story?: { cover: string; panels: StoryPanel[] };
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  href,
  priority,
  images = [],
  title,
  hasContent,
  description,
  avatars,
  link,
  number,
  story,
}) => {
  return (
    <Column fillWidth gap="m">
      {story ? (
        <ProjectStory image={story.cover} alt={title} panels={story.panels} priority={priority} />
      ) : (
        <PointerLight indicators={images.length > 1}>
          <Carousel
            sizes="(max-width: 960px) 100vw, 960px"
            items={images.map((image) => ({
              slide: image,
              alt: title,
            }))}
          />
        </PointerLight>
      )}
      <Flex
        s={{ direction: "column" }}
        fillWidth
        paddingX="s"
        paddingTop="12"
        paddingBottom="24"
        gap="l"
      >
        {title && (
          <Column flex={5} gap="8">
            {number && (
              <Text textVariant="code-default-s" onBackground="neutral-weak">
                {number}
              </Text>
            )}
            {/* A card title, not a section of the page: keep it out of "On this page" */}
            <Heading as="h2" wrap="balance" textVariant="heading-strong-xl" data-exclude-nav>
              {title}
            </Heading>
          </Column>
        )}
        {(avatars?.length > 0 || description?.trim() || hasContent) && (
          <Column flex={7} gap="16">
            {avatars?.length > 0 && <AvatarGroup avatars={avatars} size="m" reverse />}
            {description?.trim() && (
              <Text wrap="balance" textVariant="body-default-s" onBackground="neutral-weak">
                {description}
              </Text>
            )}
            <Flex gap="24" wrap>
              {hasContent && (
                <SmartLink
                  suffixIcon="arrowRight"
                  style={{ margin: "0", width: "fit-content" }}
                  href={href}
                >
                  <Text textVariant="body-default-s">Read case study</Text>
                </SmartLink>
              )}
              {link && (
                <SmartLink
                  suffixIcon="arrowUpRightFromSquare"
                  style={{ margin: "0", width: "fit-content" }}
                  href={link}
                >
                  <Text textVariant="body-default-s">View project</Text>
                </SmartLink>
              )}
            </Flex>
          </Column>
        )}
      </Flex>
    </Column>
  );
};
