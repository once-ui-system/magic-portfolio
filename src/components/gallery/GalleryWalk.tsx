"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { FocusTrap, IconButton, ScrollLock } from "@once-ui-system/core";
import type { GalleryWalkLabels } from "@/types";
import { glowOf, paintHall, type Lamp } from "./hallLight";
import type { ViewerImage } from "./PhotoViewer";
import styles from "./GalleryWalk.module.scss";

const LENS = 1000; // the CSS perspective: how far the eye is from a photo at its real size
const STEP = 430; // between one photo and the next
const YEAR_ROOM = 700; // extra room around a year
const AHEAD = 11; // photos in the hall in front of you
const SIGHT = 4200; // how far the light reaches
const STROLL = 240; // pixels a second, until you take over
const HISTORY_KEY = "__galleryWalk";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Stop = { depth: number; place?: number; text?: string; year?: boolean };

interface GalleryWalkProps {
  ref: Ref<HTMLDivElement>;
  images: ViewerImage[];
  /** The photo to stand in front of */
  at: number;
  /** A photo is open on top: stand still and stay out of the way */
  paused: boolean;
  /** Where on the screen the way in is: the hall opens out of it */
  door?: DOMRect;
  onOpen: (index: number) => void;
  onClose: () => void;
  /** Resize photos with Next.js image optimization (true) or serve the original files (false) */
  optimizeImages: boolean;
  labels?: GalleryWalkLabels;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
// The same photo always hangs at the same height
const sideOf = (place: number) => (place % 2 ? 1 : -1);
const wobble = (i: number) => Math.sin(i * 12.9898) * 0.5 + Math.sin(i * 4.1414) * 0.5;

// The whole gallery as a dark hall, lit by the photos in it. Scrolling walks along it, past them.
export function GalleryWalk({
  ref,
  images,
  at,
  paused,
  door,
  onOpen,
  onClose,
  optimizeImages,
  labels,
}: GalleryWalkProps) {
  const hall = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLCanvasElement>(null);
  // The light each photo gives off, once it has loaded
  const glows = useRef(new Map<number, HTMLCanvasElement>());
  const [started, setStarted] = useState(false);
  const endText = labels?.end ?? "That’s all, so far.";

  // The grid mixes years a little; the hall goes back through them in order. Places are positions in the
  // hall, indexes are the photos' own positions in the gallery
  const order = useMemo(
    () =>
      images
        .map((_, index) => index)
        .sort((a, b) => Number(images[b].year ?? 0) - Number(images[a].year ?? 0) || a - b),
    [images],
  );
  const atPlace = order.indexOf(at);
  const [near, setNear] = useState(atPlace);

  const { stops, photoDepth, end } = useMemo(() => {
    const stops: Stop[] = [];
    const photoDepth: number[] = [];
    const seen = new Set<string>();
    let depth = 0;
    order.forEach((index, place) => {
      const image = images[index];
      if (image.year && !seen.has(image.year)) {
        seen.add(image.year);
        depth += YEAR_ROOM;
        stops.push({ depth, text: image.year, year: true });
        depth += YEAR_ROOM;
      }
      photoDepth.push(depth);
      stops.push({ depth, place });
      depth += STEP;
    });
    depth += YEAR_ROOM;
    stops.push({ depth, text: endText });
    return { stops, photoDepth, end: depth };
  }, [images, order, endText]);

  // Everything that changes every frame lives here, outside React
  const walk = useRef({
    pos: 0,
    to: 0,
    look: { x: 0, y: 0 },
    lookTo: { x: 0, y: 0 },
    strolling: false,
    near: atPlace,
    left: -1,
  });
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const openRef = useRef<(place: number) => void>(() => {});

  const takeOver = useCallback(() => {
    walk.current.strolling = false;
    setStarted(true);
  }, []);

  const goTo = useCallback(
    (to: number) => {
      takeOver();
      walk.current.to = clamp(to, 0, end);
    },
    [end, takeOver],
  );

  // How big the photos are and how far from the middle they hang, for the stylesheet and the light alike
  const space = useRef({ width: 1, height: 1, wall: 1, aisle: 1 });
  const repaint = useRef(true);
  useLayoutEffect(() => {
    const measure = () => {
      const { innerWidth: width, innerHeight: height } = window;
      const small = width <= 768;
      const wall = small ? Math.min(width * 0.56, height * 0.34) : Math.min(432, height * 0.46);
      const aisle = small ? width * 0.34 : Math.max(width * 0.33, 368);
      space.current = { width, height, wall, aisle };
      room.current?.style.setProperty("--wall", `${wall}px`);
      room.current?.style.setProperty("--aisle", `${aisle}px`);
      repaint.current = true;
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Stand a few steps back from the photo you were last looking at
  useLayoutEffect(() => {
    const m = walk.current;
    if (paused) return;
    if (m.left === atPlace) return; // came back to the photo we left from: don't move
    m.pos = m.to = atPlace === 0 ? 0 : photoDepth[atPlace] - 320;
  }, [atPlace, paused, photoDepth]);

  useEffect(() => {
    const el = hall.current;
    if (!el) return;
    const still = prefersReducedMotion();
    const m = walk.current;
    m.strolling = !still && !started;
    let frame = 0;
    let last = performance.now();
    let painted = "";
    const tick = (now: number) => {
      const dt = Math.min(now - last, 60);
      last = now;
      if (!pausedRef.current) {
        if (m.strolling) m.to = Math.min(m.to + (STROLL * dt) / 1000, end);
        const ease = still ? 1 : 1 - Math.exp(-dt / 180);
        m.pos += (m.to - m.pos) * ease;
        m.look.x += (m.lookTo.x - m.look.x) * ease * 0.5;
        m.look.y += (m.lookTo.y - m.look.y) * ease * 0.5;
        // The whole hall moves, but every photo carries the movement itself: inside one moving 3D box
        // browsers paint the photos fine and then can't tell which of them was clicked
        const head = `translateZ(${LENS}px) rotateX(${m.look.y.toFixed(3)}deg) rotateY(${m.look.x.toFixed(3)}deg)`;
        const { width, height, wall, aisle } = space.current;
        const turn = {
          x: LENS * Math.sin((m.look.x * Math.PI) / 180),
          y: LENS * Math.sin((m.look.y * Math.PI) / 180),
        };
        const lamps: Lamp[] = [];
        for (const child of el.children as HTMLCollectionOf<HTMLElement>) {
          const away = Number(child.dataset.depth) - m.pos;
          // Photos come out of the dark and leave past your shoulder. In between they're solid, only dimmer
          // the further they are: a see-through photo in front of another looks like a ghost
          child.style.transform = `translate(-50%, -50%) ${head} translateZ(${(-away - LENS).toFixed(1)}px) ${child.dataset.place ?? ""}`;
          const seen = away > 0 ? (SIGHT - away) / (SIGHT * 0.25) : 1 + (away + 180) / 360;
          child.style.opacity = clamp(seen, 0, 1).toFixed(3);
          child.style.visibility = seen <= 0 ? "hidden" : "visible";
          const shade = child.lastElementChild as HTMLElement | null;
          if (shade) shade.style.opacity = clamp((away - 350) / (SIGHT * 0.62), 0, 0.9).toFixed(3);
          const place = Number(child.dataset.seat ?? -1);
          const glow = glows.current.get(place);
          if (glow && seen > 0) {
            const scale = LENS / (LENS + away);
            const middle = height * 0.48 + turn.y;
            lamps.push({
              glow,
              x: width / 2 - turn.x + sideOf(place) * aisle * scale,
              y: middle + wobble(place) * 0.09 * height * scale,
              floor: middle + 0.56 * height * scale,
              size: wall * 3.6 * scale,
              power: clamp(seen, 0, 1) * (0.3 + 0.7 * Math.min(scale, 1)),
            });
          }
        }
        // Standing still costs nothing
        const view = `${m.pos.toFixed(1)} ${m.look.x.toFixed(2)} ${m.look.y.toFixed(2)} ${lamps.length}`;
        if (light.current && (repaint.current || view !== painted)) {
          painted = view;
          repaint.current = false;
          paintHall(light.current, width, height, lamps);
        }
        // The photo just ahead is the one you're looking at
        let next = photoDepth.findIndex((depth) => depth > m.pos + 60);
        if (next < 0) next = photoDepth.length - 1;
        if (next !== m.near) {
          m.near = next;
          setNear(next);
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // `started` only matters the first time round
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end, photoDepth]);

  // The hall itself has the focus until Tab picks a photo, starting with the one in front of you. Only Tab makes
  // a focused photo move you: when a photo closes, the focus comes back and you stay where you were
  const tabbing = useRef(false);
  useEffect(() => {
    const el = room.current;
    if (!el || paused) return;
    el.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      tabbing.current = event.key === "Tab";
      if (event.key !== "Tab" || event.shiftKey || document.activeElement !== el) return;
      const ahead = el.querySelector<HTMLElement>(`[data-seat="${walk.current.near}"]`);
      if (!ahead) return;
      event.preventDefault();
      ahead.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [paused]);

  // Wheel, finger, mouse and keys all do one thing: move along the hall
  useEffect(() => {
    const el = room.current;
    if (!el || paused) return;
    const m = walk.current;
    let from: { x: number; y: number; to: number; id: number } | null = null;
    let dragged = false;
    let speed = 0;
    let lastMove = { at: 0, to: 0 };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const lines = event.deltaMode === 1 ? 24 : 1;
      goTo(m.to + (event.deltaY + event.deltaX) * lines * 1.6);
    };
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      from = { x: event.clientX, y: event.clientY, to: m.to, id: event.pointerId };
      dragged = false;
      speed = 0;
      lastMove = { at: event.timeStamp, to: m.to };
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch") {
        m.lookTo = {
          x: (event.clientX / window.innerWidth - 0.5) * 7,
          y: (0.5 - event.clientY / window.innerHeight) * 4,
        };
      }
      if (!from || event.pointerId !== from.id) return;
      const moved = from.y - event.clientY + (from.x - event.clientX);
      if (!dragged && Math.hypot(event.clientX - from.x, event.clientY - from.y) < 8) return;
      dragged = true;
      goTo(from.to + moved * 4);
      const dt = event.timeStamp - lastMove.at;
      if (dt > 0) speed = 0.6 * speed + 0.4 * ((m.to - lastMove.to) / dt);
      lastMove = { at: event.timeStamp, to: m.to };
    };
    const onUp = (event: PointerEvent) => {
      if (!from || event.pointerId !== from.id) return;
      from = null;
      // Let go while moving and you keep walking for a bit
      if (dragged && event.timeStamp - lastMove.at < 80 && !prefersReducedMotion())
        goTo(m.to + speed * 260);
    };
    // The end of a drag isn't a tap on whatever photo is under the finger
    const onClick = (event: MouseEvent) => {
      if (dragged) {
        event.stopPropagation();
        event.preventDefault();
        dragged = false;
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const by = {
        ArrowRight: 1,
        ArrowUp: 1,
        PageDown: 3,
        ArrowLeft: -1,
        ArrowDown: -1,
        PageUp: -3,
      }[event.key];
      if (by) {
        event.preventDefault();
        // The arrows walk the whole hall, so the focus leaves whichever photo had it
        el.focus({ preventScroll: true });
        const here = m.to + 320;
        const current =
          by > 0
            ? photoDepth.findLastIndex((depth) => depth <= here + 5)
            : photoDepth.findIndex((depth) => depth >= here - 5);
        const target =
          current < 0
            ? by > 0
              ? 0
              : photoDepth.length - 1
            : clamp(current + by, 0, photoDepth.length - 1);
        goTo(photoDepth[target] - 320);
      } else if (event.key === "Enter" && event.target === el) {
        event.preventDefault();
        openRef.current(m.near);
      } else if (event.key === "Home") goTo(0);
      else if (event.key === "End") goTo(end);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [end, goTo, paused, photoDepth]);

  // Back walks out of the hall instead of off the page. The photo viewer keeps its own entry on top of this one
  const close = useCallback(() => {
    if (window.history.state?.[HISTORY_KEY]) window.history.back();
    else onClose();
  }, [onClose]);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!window.history.state?.[HISTORY_KEY]) window.history.pushState({ [HISTORY_KEY]: true }, "");
    const onPop = () => {
      if (
        !window.history.state?.[HISTORY_KEY] &&
        !new URL(window.location.href).searchParams.has("photo")
      ) {
        onCloseRef.current();
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const open = (place: number) => {
    takeOver();
    walk.current.to = walk.current.pos;
    walk.current.left = place;
    onOpen(order[place]);
  };
  openRef.current = open;

  const from = photoDepth[Math.max(near - 3, 0)] - YEAR_ROOM;
  const until =
    photoDepth[Math.min(near + AHEAD, photoDepth.length - 1)] +
    (near + AHEAD >= photoDepth.length ? end : 0);
  const current = images[order[near]];

  return createPortal(
    <FocusTrap active={!paused} autoFocus={false} restoreFocus={false} onEscape={close}>
      <ScrollLock enabled />
      <div
        ref={room}
        className={styles.room}
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-label={labels?.dialog ?? "A walk through the gallery"}
        inert={paused}
        style={
          door &&
          ({
            "--door": `inset(${door.top}px ${window.innerWidth - door.right}px ${window.innerHeight - door.bottom}px ${door.left}px round 16px)`,
          } as CSSProperties)
        }
      >
        <canvas ref={light} className={styles.light} aria-hidden="true" />
        <div className={styles.grain} aria-hidden="true" />
        <div ref={ref}>
          <div ref={hall} className={styles.hall} style={{ perspective: LENS }}>
            {stops
              .filter((stop) => stop.depth >= from && stop.depth <= until)
              .map((stop) => {
                if (stop.place === undefined) {
                  return (
                    <div
                      key={stop.text}
                      data-depth={stop.depth}
                      className={stop.year ? styles.year : styles.words}
                      style={{ zIndex: Math.round(end - stop.depth) }}
                    >
                      {stop.text}
                    </div>
                  );
                }
                const place = stop.place;
                const index = order[place];
                const image = images[index];
                const ratio = image.width && image.height ? image.width / image.height : 4 / 3;
                const side = sideOf(place);
                return (
                  <button
                    key={image.src}
                    type="button"
                    data-depth={stop.depth}
                    data-gallery-index={index}
                    data-seat={place}
                    data-place={`translate(calc(var(--aisle) * ${side}), ${(wobble(place) * 9).toFixed(1)}vh) rotateY(${side * -24}deg)`}
                    className={styles.photo}
                    aria-label={`Open ${image.title || image.alt}`}
                    style={{
                      // Every photo gets about the same wall, whatever its shape
                      width: `calc(var(--wall) * ${Math.sqrt(ratio).toFixed(3)})`,
                      aspectRatio: String(ratio),
                      zIndex: Math.round(end - stop.depth),
                    }}
                    onClick={() => open(place)}
                    onFocus={() => {
                      if (tabbing.current) goTo(photoDepth[place] - 320);
                    }}
                  >
                    {/* The same sizes the grid asks for, so no photo is downloaded twice */}
                    <Image
                      src={image.src}
                      alt=""
                      fill
                      sizes="(max-width: 560px) 100vw, 50vw"
                      unoptimized={!optimizeImages}
                      loading="eager"
                      draggable={false}
                      onLoad={(event) => {
                        const glow = glows.current.has(place) ? null : glowOf(event.currentTarget);
                        if (glow) glows.current.set(place, glow);
                        repaint.current = true;
                      }}
                    />
                    <span className={styles.shade} />
                  </button>
                );
              })}
          </div>
        </div>

        <div className={styles.sign} aria-hidden="true">
          <span key={near} className={styles.title}>
            {current?.title || " "}
          </span>
          <span className={styles.count}>
            {current?.year ? `${current.year} · ` : ""}
            {near + 1} of {images.length}
          </span>
        </div>
        <p className={styles.hint} data-gone={started || undefined}>
          <span className={styles.mouse}>
            {labels?.hint ?? "Scroll, drag or use the arrow keys to walk"}
          </span>
          <span className={styles.touch}>
            {labels?.touchHint ?? "Swipe to walk, tap a photo to open it"}
          </span>
        </p>
        <div className={styles.close}>
          <IconButton
            icon="close"
            variant="tertiary"
            size="l"
            aria-label={labels?.leave ?? "Leave the gallery walk"}
            onClick={close}
          />
        </div>
      </div>
    </FocusTrap>,
    document.body,
  );
}
