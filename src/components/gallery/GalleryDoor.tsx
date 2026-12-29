"use client";

import { useCallback, useEffect, useRef, type CSSProperties, type Ref } from "react";
import Image from "next/image";
import { Icon } from "@once-ui-system/core";
import type { GalleryWalkLabels } from "@/types";
import { glowOf, paintHall } from "./hallLight";
import type { ViewerImage } from "./PhotoViewer";
import styles from "./GalleryDoor.module.scss";

const LENS = 1000;
const FIRST = 120; // how far in the nearest photo hangs
const STEP = 560;
const SHOWN = 7;

interface GalleryDoorProps {
  ref: Ref<HTMLButtonElement>;
  images: ViewerImage[];
  /** The pointer or the focus is on it: a click is likely */
  onNear: () => void;
  onEnter: () => void;
  /** Resize photos with Next.js image optimization (true) or serve the original files (false) */
  optimizeImages: boolean;
  labels?: GalleryWalkLabels;
}

// The end of the gallery: a look into the hall, with the newest photos already hanging in it. Click to walk in.
export function GalleryDoor({
  ref,
  images,
  onNear,
  onEnter,
  optimizeImages,
  labels,
}: GalleryDoorProps) {
  const light = useRef<HTMLCanvasElement>(null);
  const glows = useRef(new Map<number, HTMLCanvasElement>());
  const photos = images.slice(0, SHOWN);

  const paint = useCallback(() => {
    const canvas = light.current;
    if (!canvas) return;
    const { offsetWidth: width, offsetHeight: height } = canvas;
    if (!width) return;
    paintHall(
      canvas,
      width,
      height,
      [...glows.current].map(([place, glow]) => {
        const scale = LENS / (LENS + FIRST + place * STEP);
        const side = place % 2 ? 1 : -1;
        return {
          glow,
          x: width / 2 + side * width * 0.36 * scale,
          y: height * 0.46,
          floor: height * (0.46 + 0.52 * scale),
          size: height * 1.9 * scale,
          power: 0.35 + 0.65 * scale,
        };
      }),
    );
  }, []);

  useEffect(() => {
    if (!light.current) return;
    const observer = new ResizeObserver(paint);
    observer.observe(light.current);
    return () => observer.disconnect();
  }, [paint]);

  const years = images.map((image) => Number(image.year)).filter(Boolean);
  const oldest = Math.min(...years);
  const newest = Math.max(...years);

  return (
    <button
      ref={ref}
      type="button"
      className={styles.door}
      onPointerEnter={onNear}
      onFocus={onNear}
      onClick={onEnter}
    >
      <canvas ref={light} className={styles.light} aria-hidden="true" />
      <span className={styles.hall} style={{ perspective: LENS }} aria-hidden="true">
        {photos.map((image, place) => {
          const ratio = image.width && image.height ? image.width / image.height : 4 / 3;
          const side = place % 2 ? 1 : -1;
          return (
            <span
              key={image.src}
              className={styles.photo}
              style={
                {
                  "--side": side,
                  "--away": `${-(FIRST + place * STEP)}px`,
                  "--dim": Math.min(place * 0.13, 0.8),
                  width: `calc(var(--wall) * ${Math.sqrt(ratio).toFixed(3)})`,
                  aspectRatio: String(ratio),
                  zIndex: SHOWN - place,
                } as CSSProperties
              }
            >
              {/* The same sizes the grid asks for, so no photo is downloaded twice */}
              <Image
                src={image.src}
                alt=""
                fill
                sizes="(max-width: 560px) 100vw, 50vw"
                unoptimized={!optimizeImages}
                onLoad={(event) => {
                  const glow = glowOf(event.currentTarget);
                  if (glow) glows.current.set(place, glow);
                  paint();
                }}
              />
            </span>
          );
        })}
      </span>
      <span className={styles.sign}>
        <span className={styles.title}>
          {labels?.enter ?? "Walk through them"}
          <Icon name="arrowRight" size="s" />
        </span>
        <span className={styles.count}>
          {labels?.summary?.(images.length) ?? `${images.length} photos`}
          {years.length > 0 && oldest < newest ? `, ${newest} to ${oldest}` : ""}
        </span>
      </span>
    </button>
  );
}
