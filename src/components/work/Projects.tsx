import { getNumberLabels } from "@/utils/numbering";
import { getProjectCover } from "@/utils/projects";
import { getPosts } from "@/utils/utils";
import { Column } from "@once-ui-system/core";
import { ProjectCard } from "@/components";
import { ScrollReveal } from "@/components/ScrollReveal";
import { features } from "@/resources";

interface ProjectsProps {
  range?: [number, number?];
  exclude?: string[];
  /** Let projects with a `story` in their front matter tell it from the cover (the work page). */
  stories?: boolean;
  /** Fade projects in on scroll (features.scrollReveal), for the work page */
  reveal?: boolean;
}

function getStory({ images, story }: ReturnType<typeof getPosts>[number]["metadata"]) {
  const cover = getProjectCover(images);
  if (!(features.projectStory ?? true) || !cover || story.length !== 3) return undefined;
  return { cover, panels: story };
}

export function Projects({ range, exclude, stories = false, reveal }: ProjectsProps) {
  let allProjects = getPosts(["src", "app", "work", "projects"]);

  // Exclude by slug (exact match)
  if (exclude && exclude.length > 0) {
    allProjects = allProjects.filter((post) => !exclude.includes(post.slug));
  }

  const sortedProjects = allProjects.sort((a, b) => {
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });

  const numbers = getNumberLabels("work");
  const displayedProjects = range
    ? sortedProjects.slice(range[0] - 1, range[1] ?? sortedProjects.length)
    : sortedProjects;

  return (
    <Column fillWidth gap="xl" marginBottom="40" paddingX="l">
      {displayedProjects.map((post, index) => {
        const card = (
          <ProjectCard
            priority={index < 2}
            key={post.slug}
            href={`/work/${post.slug}`}
            images={post.metadata.images}
            title={post.metadata.title}
            description={post.metadata.summary}
            hasContent={post.content.trim() !== ""}
            avatars={
              post.metadata.team?.map((member) => ({
                src: member.avatar,
                "aria-label": member.name,
              })) || []
            }
            link={post.metadata.link || ""}
            number={numbers[post.slug]}
            story={stories ? getStory(post.metadata) : undefined}
          />
        );
        return reveal ? <ScrollReveal key={post.slug}>{card}</ScrollReveal> : card;
      })}
    </Column>
  );
}
