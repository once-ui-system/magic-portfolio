import { getProjectCover } from "@/utils/projects";
import { getSortedPosts } from "@/utils/utils";
import { Column } from "@once-ui-system/core";
import { SectionHeader } from "./SectionHeader";
import { WorkDoorsRow } from "./WorkDoorsRow";

interface WorkDoorsProps {
  range?: [number, number?];
}

export function WorkDoors({ range = [1, 5] }: WorkDoorsProps) {
  // A door is a picture, so projects without a still cover are left out
  const doors = getSortedPosts(["src", "app", "work", "projects"], range).flatMap((project) => {
    const image = getProjectCover(project.metadata.images);
    if (!image) return [];
    return [
      {
        href: `/work/${project.slug}`,
        image,
        name: project.metadata.title,
        line: project.metadata.summary,
        year: new Date(project.metadata.publishedAt).getFullYear(),
      },
    ];
  });
  if (doors.length === 0) return null;

  return (
    <Column fillWidth gap="16">
      <SectionHeader title="Latest work" link={{ href: "/work", label: "All projects" }} />
      <WorkDoorsRow doors={doors} />
    </Column>
  );
}
