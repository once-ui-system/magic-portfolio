"use client";

import { Column, SmartLink, Text } from "@once-ui-system/core";
import Image from "next/image";
import { type CSSProperties, type MouseEvent, useState } from "react";
import styles from "./WorkDoors.module.scss";

export interface Door {
  href: string;
  image: string;
  name: string;
  line: string;
  year: number;
}

const SIZES = "(max-width: 960px) 100vw, 960px";

// The latest projects as a row of doors, one of them open. Pointing at a door, or reaching it with the
// keyboard, opens it. On a touch screen the first tap opens and the second goes in. Without
// JavaScript the first stays open and every door is a link.
export function WorkDoorsRow({ doors }: { doors: Door[] }) {
  const [open, setOpen] = useState(0);

  const enter = (event: MouseEvent, index: number) => {
    // A new tab was asked for, or the door is already open
    if (index === open || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    setOpen(index);
  };

  return (
    <div className={styles.doors} style={{ "--closed": doors.length - 1 } as CSSProperties}>
      <ul className={styles.row}>
        {doors.map((door, index) => (
          <li key={door.href} className={styles.door} data-open={index === open || undefined}>
            <SmartLink
              unstyled
              fillWidth
              href={door.href}
              className={styles.link}
              aria-label={door.name}
              onPointerEnter={(event: React.PointerEvent) =>
                event.pointerType === "mouse" && setOpen(index)
              }
              onFocus={(event: React.FocusEvent) =>
                event.currentTarget.matches(":focus-visible") && setOpen(index)
              }
              onClick={(event: MouseEvent) => enter(event, index)}
            >
              <Image
                className={styles.cover}
                src={door.image}
                alt=""
                width={1920}
                height={1080}
                sizes={SIZES}
                priority={index === 0}
              />
              <span className={styles.name} aria-hidden="true">
                {door.name}
              </span>
            </SmartLink>
          </li>
        ))}
      </ul>
      {/* Every caption sits in the same place, so the longest one sets the height and nothing below moves */}
      <div className={styles.captions}>
        {doors.map((door, index) => (
          <Column
            key={door.href}
            gap="8"
            className={styles.caption}
            data-open={index === open || undefined}
            aria-hidden={index !== open}
          >
            <Text textVariant="code-default-s" onBackground="neutral-weak">
              {door.year}
            </Text>
            <Text as="h3" textVariant="heading-strong-l" wrap="balance">
              {door.name}
            </Text>
            {door.line && (
              <Text textVariant="body-default-s" onBackground="neutral-weak" wrap="pretty">
                {door.line}
              </Text>
            )}
          </Column>
        ))}
      </div>
    </div>
  );
}
