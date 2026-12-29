import { Newsletter } from "@/components";
import { Projects } from "@/components/work/Projects";
import {
  type AestheticName,
  aesthetic,
  aesthetics,
  display,
  features,
  homeSections,
} from "@/resources";
import type { HomeSection } from "@/types";
import { galleryIsPublic } from "@/utils/gallerySeo";
import { isRouteEnabled } from "@/utils/routes";
import { Column } from "@once-ui-system/core";
import { ContactStrip } from "./ContactStrip";
import { GalleryMarquee } from "./GalleryMarquee";
import { HeroCentered } from "./HeroCentered";
import { HeroSplit } from "./HeroSplit";
import { HeroStatement } from "./HeroStatement";
import { HeroTerminal } from "./HeroTerminal";
import { PostsFeatured } from "./PostsFeatured";
import { PostsGrid } from "./PostsGrid";
import { PostsList } from "./PostsList";
import { Ticker } from "./Ticker";
import { WorkBento } from "./WorkBento";
import { WorkDoors } from "./WorkDoors";
import { WorkIndex } from "./WorkIndex";

function Section({ section }: { section: HomeSection }) {
  switch (section.type) {
    case "hero":
      if (section.variant === "statement") return <HeroStatement />;
      if (section.variant === "split") return <HeroSplit />;
      if (section.variant === "terminal") return <HeroTerminal />;
      return <HeroCentered />;
    case "ticker":
      return <Ticker />;
    case "work":
      if (section.variant === "doors") return <WorkDoors range={section.range} />;
      if (section.variant === "index") return <WorkIndex range={section.range} />;
      if (section.variant === "bento") return <WorkBento range={section.range} />;
      return <Projects range={section.range} />;
    case "posts":
      if (section.variant === "list") return <PostsList range={section.range} />;
      if (section.variant === "featured") return <PostsFeatured range={section.range} />;
      return <PostsGrid range={section.range} />;
    case "gallery":
      return <GalleryMarquee count={section.count} />;
    case "contact":
      return <ContactStrip />;
    case "newsletter":
      return <Newsletter />;
  }
}

// Sections that list posts or projects link into /blog or /work, so they leave the home page
// when that route is switched off in `routes`. The gallery strip leaves while the gallery isn't
// public (switched off or behind a password).
function linksToEnabledRoute(section: HomeSection) {
  if (section.type === "work") return isRouteEnabled("/work");
  if (section.type === "posts") return isRouteEnabled("/blog");
  if (section.type === "gallery") return galleryIsPublic();
  return true;
}

// features.workDoors: the aesthetic's work sections become one row of doors, where the first one was
function withWorkDoors(sections: HomeSection[]): HomeSection[] {
  if (!features.workDoors) return sections;
  const first = sections.findIndex((section) => section.type === "work");
  return sections.flatMap((section, index): HomeSection[] => {
    if (section.type !== "work") return [section];
    return index === first ? [{ type: "work", variant: "doors" }] : [];
  });
}

function sectionsFor(name: AestheticName): HomeSection[] {
  const sections = homeSections.length > 0 ? homeSections : withWorkDoors(aesthetics[name].home);
  return sections.filter(linksToEnabledRoute);
}

/**
 * With the aesthetic switcher on, every aesthetic's sections are rendered once,
 * merged in page order, each tagged with the aesthetics that show it; CSS from
 * AestheticStyles hides the rest. Without it, only the chosen aesthetic renders.
 */
function mergeSections(): { section: HomeSection; shownIn: AestheticName[] }[] {
  const merged: { key: string; section: HomeSection; shownIn: AestheticName[] }[] = [];
  for (const name of Object.keys(aesthetics) as AestheticName[]) {
    let cursor = -1;
    for (const section of sectionsFor(name)) {
      const key = JSON.stringify(section);
      const existing = merged.findIndex((item) => item.key === key);
      if (existing !== -1) {
        merged[existing].shownIn.push(name);
        cursor = existing;
      } else {
        merged.splice(cursor + 1, 0, { key, section, shownIn: [name] });
        cursor += 1;
      }
    }
  }
  return merged;
}

export function HomeSections() {
  if (!display.aestheticSwitcher) {
    return sectionsFor(aesthetic).map((section) => (
      <Section key={JSON.stringify(section)} section={section} />
    ));
  }

  return mergeSections().map(({ section, shownIn }) => (
    <Column key={JSON.stringify(section)} fillWidth data-aesthetic-only={shownIn.join(" ")}>
      <Section section={section} />
    </Column>
  ));
}
