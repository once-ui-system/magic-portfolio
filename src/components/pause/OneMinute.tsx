"use client";

import { features } from "@/resources";
import { Button, Column, FocusTrap, Row, ScrollLock, Text } from "@once-ui-system/core";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./OneMinute.module.scss";

const MINUTE = 60_000;
const SETTLE = 2500; // time to let go of the mouse before it counts
const NUDGE = 14; // pixels a mouse may drift on its own

type Phase = "closed" | "settling" | "running" | "broken" | "done";

export interface OneMinuteProps {
  title?: string;
  button?: string;
  /** Said as the lights go out */
  settling?: string;
  /** Said after a full minute */
  done?: string;
  again?: string;
  back?: string;
}

const seconds = (ms: number) => {
  const whole = Math.floor(ms / 1000);
  return `${whole} ${whole === 1 ? "second" : "seconds"}`;
};

/**
 * `<OneMinute />` in any post or project (features.oneMinute): sixty seconds with nothing to do. The
 * page goes dark but for one light, which grows for as long as nobody touches anything. There is no
 * countdown, because watching one would be something to do.
 */
export function OneMinute(props: OneMinuteProps) {
  if (!features.oneMinute) return null;
  return <Pause {...props} />;
}

function Pause({
  title = "One minute of nothing",
  button = "Turn off the lights",
  settling = "Hands off. There is nothing to do now.",
  done = "Nothing happened, and you stayed for all of it.",
  again = "Try again",
  back = "Back to reading",
}: OneMinuteProps) {
  const [phase, setPhase] = useState<Phase>("closed");
  const [lasted, setLasted] = useState(0);
  const [why, setWhy] = useState("");
  const opener = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const open = phase !== "closed";

  const close = useCallback(() => {
    setPhase("closed");
    opener.current?.querySelector("button")?.focus({ preventScroll: true });
  }, []);

  const begin = () => {
    setLasted(0);
    setPhase("settling");
  };

  // Buttons come and go with the phase; the focus must not fall out of the room with them
  useEffect(() => {
    if (phase !== "closed" && !room.current?.contains(document.activeElement)) {
      room.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  useEffect(() => {
    if (!open) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [open, close]);

  useEffect(() => {
    if (phase !== "settling") return;
    const timer = setTimeout(() => setPhase("running"), SETTLE);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "running") return;
    const startedAt = performance.now();
    let origin: { x: number; y: number } | null = null;
    // Phones switch their screen off sooner than a minute; not every browser lets a page ask
    let lock: WakeLockSentinel | undefined;
    let over = false;
    navigator.wakeLock?.request("screen").then(
      (granted) => {
        if (over) granted.release();
        else lock = granted;
      },
      () => {},
    );

    const stop = (reason: string) => {
      setLasted(performance.now() - startedAt);
      setWhy(reason);
      setPhase("broken");
    };
    const onMove = (event: PointerEvent) => {
      origin ??= { x: event.clientX, y: event.clientY };
      if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > NUDGE) {
        stop("Then you moved.");
      }
    };
    const onPress = () => stop("Then you reached for the screen.");
    const onWheel = () => stop("Then you scrolled.");
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") stop("Then you pressed a key.");
    };
    const onLeave = () => {
      if (document.hidden) stop("Then you left.");
    };
    const finish = setTimeout(() => {
      setLasted(MINUTE);
      setPhase("done");
    }, MINUTE);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onPress);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onLeave);
    return () => {
      over = true;
      lock?.release();
      clearTimeout(finish);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onPress);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onLeave);
    };
  }, [phase]);

  const ended = phase === "broken" || phase === "done";

  return (
    <>
      {/* The stage is dark in both themes */}
      <Column
        ref={opener}
        data-theme="dark"
        fillWidth
        center
        gap="24"
        paddingX="24"
        paddingY="64"
        marginTop="16"
        marginBottom="24"
        radius="l"
        border="neutral-alpha-weak"
        className={styles.stage}
      >
        <span className={styles.ember} aria-hidden="true" />
        <Text textVariant="heading-strong-l" onBackground="neutral-strong" align="center">
          {title}
        </Text>
        <Button size="m" weight="default" data-border="rounded" onClick={begin}>
          {button}
        </Button>
      </Column>
      {open &&
        createPortal(
          <FocusTrap active autoFocus={false} restoreFocus={false}>
            <ScrollLock enabled />
            <div
              className={styles.room}
              data-theme="dark"
              data-phase={phase}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              tabIndex={-1}
              ref={room}
            >
              <span className={styles.light} aria-hidden="true" />
              <Column gap="12" align="center" className={styles.words} aria-live="polite">
                {phase === "settling" && (
                  <Text textVariant="body-default-l" onBackground="neutral-weak">
                    {settling}
                  </Text>
                )}
                {ended && (
                  <>
                    <Text textVariant="display-strong-l" onBackground="neutral-strong">
                      {phase === "done" ? "That was a minute." : `${seconds(lasted)}.`}
                    </Text>
                    <Text textVariant="body-default-l" onBackground="neutral-weak">
                      {phase === "done" ? done : why}
                    </Text>
                  </>
                )}
              </Column>
              {ended && (
                <Row gap="12" wrap horizontal="center" className={styles.actions}>
                  <Button
                    size="m"
                    weight="default"
                    variant="secondary"
                    data-border="rounded"
                    onClick={begin}
                  >
                    {again}
                  </Button>
                  <Button size="m" weight="default" data-border="rounded" onClick={close}>
                    {back}
                  </Button>
                </Row>
              )}
            </div>
          </FocusTrap>,
          document.body,
        )}
    </>
  );
}
