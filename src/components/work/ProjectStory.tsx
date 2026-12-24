"use client";

import { Media, Text } from "@once-ui-system/core";
import { type CSSProperties, useEffect, useRef } from "react";
import styles from "./ProjectStory.module.scss";

export interface StoryPanel {
  title: string;
  text: string;
  /** Fills the card behind the words, which sit at the bottom. Portrait images fit best. */
  image?: string;
}

interface ProjectStoryProps {
  image: string;
  alt: string;
  panels: StoryPanel[];
  /** Load the cover early, for a project at the top of the page */
  priority?: boolean;
}

const SIZES = "(max-width: 960px) 100vw, 960px";

/**
 * A project's cover that comes apart on scroll: it splits in three, and each piece turns over to tell
 * part of the story. On phones and with reduced motion, the cover and the cards simply stack.
 * The idea is from uselayouts' Scroll Split Cards (MIT, Urvish Mali), rebuilt on Once UI tokens.
 */
export function ProjectStory({ image, alt, panels, priority }: ProjectStoryProps) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const stage = el.firstElementChild as HTMLElement;
      // From the moment the stage is pinned until it reaches the end of the track
      const pinnedAt = Number.parseFloat(getComputedStyle(stage).top) || 0;
      const distance = el.offsetHeight - stage.offsetHeight;
      const travelled = pinnedAt - el.getBoundingClientRect().top;
      const progress = distance > 0 ? Math.min(Math.max(travelled / distance, 0), 1) : 0;
      el.style.setProperty("--progress", progress.toFixed(4));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div ref={track} className={styles.track}>
      <div className={styles.stage}>
        <div className={styles.cover}>
          <Media
            src={image}
            alt={alt}
            aspectRatio="16 / 9"
            sizes={SIZES}
            radius="l"
            priority={priority}
          />
        </div>
        <ol className={styles.panels}>
          {panels.map((panel, index) => (
            <li
              key={panel.title}
              className={styles.panel}
              style={{ "--index": index } as CSSProperties}
            >
              {/* The same file as the cover, so it's one download */}
              <div className={styles.front} aria-hidden="true">
                <div className={styles.slice}>
                  <Media
                    src={image}
                    alt=""
                    aspectRatio="16 / 9"
                    sizes={SIZES}
                    priority={priority}
                  />
                </div>
              </div>
              <div className={styles.back} data-image={panel.image ? "" : undefined}>
                {panel.image && (
                  <div className={styles.art}>
                    <Media
                      src={panel.image}
                      alt=""
                      stretch
                      fillHeight
                      sizes="(max-width: 768px) 100vw, 320px"
                    />
                  </div>
                )}
                <div className={styles.copy}>
                  <Text aria-hidden textVariant="code-default-xs" className={styles.weak}>
                    {index + 1}
                  </Text>
                  <Text as="h3" textVariant="heading-strong-l" wrap="balance" data-exclude-nav>
                    {panel.title}
                  </Text>
                  <Text as="p" textVariant="body-default-s" wrap="pretty" className={styles.weak}>
                    {panel.text}
                  </Text>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
