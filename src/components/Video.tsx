"use client";

import { Column, IconButton, Row } from "@once-ui-system/core";
import { useEffect, useRef, useState } from "react";

export interface VideoProps {
  src: string;
  /** Still shown before the clip plays, and in its place for visitors who prefer reduced motion */
  poster?: string;
  /** Describes the clip to screen readers */
  alt?: string;
  /** The browser's own player, which waits to be started, instead of a silent loop */
  controls?: boolean;
}

/**
 * A short clip in a post or project: silent and looping while it is on screen, with a pause button.
 * It does not start on its own for visitors who prefer reduced motion. Takes plain string and
 * boolean props, so it can be written in MDX. Switch: features.video.
 */
export function Video({ src, poster, alt, controls = false }: VideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // null until the visitor presses the button; their choice then outlasts scrolling
  const [choice, setChoice] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || controls) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.25,
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [controls]);

  useEffect(() => {
    const video = ref.current;
    if (!video || controls) return;
    const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (visible && (choice ?? motion)) video.play().catch(() => {});
    else video.pause();
  }, [visible, choice, controls]);

  return (
    <Column
      fillWidth
      position="relative"
      overflow="hidden"
      radius="l"
      border="neutral-alpha-weak"
      marginTop="8"
      marginBottom="16"
    >
      <video
        ref={ref}
        src={src}
        poster={poster}
        aria-label={alt}
        controls={controls}
        muted={!controls}
        loop={!controls}
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        style={{ display: "block", width: "100%", height: "auto" }}
      />
      {!controls && (
        <Row position="absolute" right="8" bottom="8" radius="m" background="surface">
          <IconButton
            variant="secondary"
            icon={playing ? "pause" : "play"}
            aria-label={playing ? "Pause video" : "Play video"}
            onClick={() => setChoice(!playing)}
          />
        </Row>
      )}
    </Column>
  );
}
