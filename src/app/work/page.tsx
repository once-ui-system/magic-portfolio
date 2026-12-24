import { PublicationBrowser } from "@/components/PublicationBrowser";
import { getPublications } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { work } from "@/resources";

export const metadata = pageMetadata(work);

export default function Work() {
  return (
    <PublicationBrowser
      title={work.label}
      description={work.description}
      publications={getPublications()}
      topicGroups={work.topicGroups}
    />
  );
}
