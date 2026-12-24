"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import Image from "next/image";
import { Icon } from "./Icon";
import styles from "./PhotoWall.module.css";

type Photo = { src: string; alt: string; width: number; height: number };

export function PhotoWall({ photos }: { photos: Photo[] }) {
  const wallRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const photo = current === null ? null : photos[current];

  // The grid version is already loaded, so it stands in while the large one arrives.
  const preview =
    current === null ? "" : wallRef.current?.querySelectorAll("img")[current]?.currentSrc;

  const open = (index: number) => {
    setCurrent(index);
    dialogRef.current?.showModal();
  };

  const move = (step: number) =>
    setCurrent((index) => ((index ?? 0) + step + photos.length) % photos.length);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") move(1);
    if (event.key === "ArrowLeft") move(-1);
  };

  return (
    <>
      <ul ref={wallRef} className={styles.wall}>
        {photos.map((item, index) => {
          const ratio = item.width / item.height;

          return (
            <li key={item.src} style={{ "--ratio": ratio } as React.CSSProperties}>
              <button type="button" onClick={() => open(index)} aria-label={`Open photo: ${item.alt}`}>
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  priority={index < 3}
                  sizes={`(max-width: 48rem) 100vw, ${Math.round(ratio * 24)}rem`}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label="Photo viewer"
        onKeyDown={onKeyDown}
        onClose={() => setCurrent(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        {photo && (
          <>
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="96vw"
              className={styles.full}
              style={
                {
                  "--ratio": photo.width / photo.height,
                  backgroundImage: preview && `url("${preview}")`,
                } as React.CSSProperties
              }
            />
            <div className={styles.controls}>
              <button type="button" onClick={() => move(-1)} aria-label="Previous photo">
                <Icon name="arrowLeft" />
              </button>
              <span>
                {(current ?? 0) + 1} / {photos.length}
              </span>
              <button type="button" onClick={() => move(1)} aria-label="Next photo">
                <Icon name="arrowRight" />
              </button>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close viewer"
              >
                <Icon name="close" />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
