"use client";

import { features, gallery } from "@/resources";
import type { ImageDimensions } from "@/utils/imageDimensions";
import { Column, Grid, Media, Text } from "@once-ui-system/core";
import dynamic from "next/dynamic";
import { type ReactElement, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GalleryDoor } from "./GalleryDoor";
import styles from "./GalleryView.module.scss";
import { PhotoViewer, type ViewerImage, photoSlug } from "./PhotoViewer";

// The hall is only downloaded by people about to walk in
const loadWalk = () => import("./GalleryWalk");
const GalleryWalk = dynamic(() => loadWalk().then((mod) => mod.GalleryWalk), { ssr: false });

type GalleryImage = (typeof gallery.images)[number];

// `orientation` crops the thumbnail as before; without it the photo keeps its own proportions
function aspectRatioOf(image: GalleryImage, size?: { width: number; height: number }) {
  if (image.orientation) return image.orientation === "horizontal" ? "16 / 9" : "3 / 4";
  return size ? `${size.width} / ${size.height}` : undefined;
}

/** Shows the photo's `title` and `year` over its lower edge on hover and keyboard focus. */
function withCaption(image: GalleryImage, photo: ReactElement) {
  if (!(features.galleryCaptions ?? true) || !image.title) return photo;
  return (
    <Column key={image.src} fillWidth className={styles.photo}>
      {photo}
      {/* The photo's button is already named after its alt text, so this is for the eyes only */}
      <div className={styles.caption} aria-hidden="true">
        <Text textVariant="label-default-s" wrap="balance">
          {image.title}
        </Text>
        {image.year && (
          <Text textVariant="code-default-xs" className={styles.year}>
            {image.year}
          </Text>
        )}
      </div>
    </Column>
  );
}

export default function GalleryView({ dimensions = {} }: { dimensions?: ImageDimensions }) {
  const viewer = gallery.viewer;
  const viewerOn = viewer?.display ?? true;
  const param = viewer?.deepLink === false ? null : (viewer?.deepLinkParam ?? "photo");
  const openLabel = viewer?.labels?.open ?? ((alt: string) => `View ${alt}`);

  // Index of the photo open in the viewer, null when it's closed
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const images = useMemo<ViewerImage[]>(
    () => gallery.images.map((image) => ({ ...image, ...dimensions[image.src] })),
    [dimensions],
  );

  // features.galleryWalk. Its photos open in the viewer, so it needs the viewer on
  const walkOn = features.galleryWalk && viewerOn && images.length > 1;
  const [walking, setWalking] = useState(false);
  const [door, setDoor] = useState<DOMRect>();
  // Where the walk was left when a photo was opened from it, and where it goes on when it closes
  const [walkAt, setWalkAt] = useState(0);
  const walkRef = useRef<HTMLDivElement>(null);
  const doorRef = useRef<HTMLButtonElement>(null);

  const getThumbnail = useCallback(
    (index: number) =>
      (walkRef.current ?? gridRef.current)?.querySelector<HTMLElement>(
        `[data-gallery-index="${index}"]`,
      ) ?? null,
    [],
  );

  // `?photo=<file name>` opens that photo straight away (shared links, and Forward after closing)
  useEffect(() => {
    if (!viewerOn || !param) return;
    const openFromUrl = () => {
      const slug = new URL(window.location.href).searchParams.get(param);
      const index = slug ? images.findIndex((image) => photoSlug(image.src) === slug) : -1;
      if (index >= 0) setOpenIndex((current) => current ?? index);
    };
    openFromUrl();
    window.addEventListener("popstate", openFromUrl);
    return () => window.removeEventListener("popstate", openFromUrl);
  }, [images, param, viewerOn]);

  const onClosed = useCallback((index: number) => {
    setWalkAt(index);
    setOpenIndex(null);
  }, []);

  const content = (
    <>
      <Grid ref={gridRef} masonry columns={2} s={{ columns: 1 }}>
        {gallery.images.map((image, index) => {
          const shared = {
            priority: index < 10,
            sizes: "(max-width: 560px) 100vw, 50vw",
            radius: "m" as const,
            aspectRatio: aspectRatioOf(image, dimensions[image.src]),
            src: image.src,
            alt: image.alt,
          };
          if (!viewerOn) return withCaption(image, <Media key={image.src} enlarge {...shared} />);
          return withCaption(
            image,
            <Media
              key={image.src}
              {...shared}
              role="button"
              tabIndex={0}
              aria-label={openLabel(image.alt)}
              aria-haspopup="dialog"
              data-gallery-index={index}
              className="cursor-zoom-in focus-ring"
              // Media sets `outline: none` inline, which would hide the keyboard focus ring
              style={{ outline: undefined }}
              onClick={() => setOpenIndex(index)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOpenIndex(index);
                }
              }}
            />,
          );
        })}
      </Grid>
      {openIndex !== null && (
        <PhotoViewer
          images={images}
          startIndex={openIndex}
          getThumbnail={getThumbnail}
          onClosed={onClosed}
          urlParam={param}
          optimizeImages={viewer?.optimizeImages ?? true}
          labels={viewer?.labels}
          scrollToThumbnail={!walking}
          dark={walking}
        />
      )}
      {walkOn && (
        <GalleryDoor
          ref={doorRef}
          images={images}
          optimizeImages={viewer?.optimizeImages ?? true}
          labels={gallery.walk}
          onNear={loadWalk}
          onEnter={() => {
            setDoor(doorRef.current?.getBoundingClientRect());
            setWalkAt(0);
            setWalking(true);
          }}
        />
      )}
      {walking && (
        <GalleryWalk
          ref={walkRef}
          images={images}
          at={walkAt}
          paused={openIndex !== null}
          door={door}
          optimizeImages={viewer?.optimizeImages ?? true}
          labels={gallery.walk}
          onOpen={setOpenIndex}
          onClose={() => {
            setWalking(false);
            // Once the hall has let go of the focus
            setTimeout(() => doorRef.current?.focus({ preventScroll: true }));
          }}
        />
      )}
    </>
  );

  // The page lays its children out in a row, so the door needs a column to sit under the grid
  return walkOn ? (
    <Column fillWidth gap="32">
      {content}
    </Column>
  ) : (
    content
  );
}
