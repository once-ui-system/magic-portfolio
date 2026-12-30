"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface Layer {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** The canvas's CSS `color`, so drawings follow the theme */
  color: string;
}

const FADE_EVERY = 1 / 30; // a fixed beat, so trails last as long on a 120 Hz screen as on a 60 Hz one

/**
 * A canvas that is crisp on any display and only animates while it is on screen.
 *
 * `step` advances the drawing by real seconds and can paint on a trail layer, which keeps what was
 * drawn and lets it fade. `draw` paints the current moment on top of it.
 */
export function useCanvas({
  running,
  fade,
  step,
  draw,
}: {
  running: boolean;
  /** How much of the trails goes out on each beat, 0 to 1 */
  fade: number;
  step: (seconds: number, trails: Layer) => void;
  draw: (frame: Layer) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const trails = useRef<CanvasRenderingContext2D | null>(null);
  const sinceFade = useRef(0);
  const [visible, setVisible] = useState(false);
  const callbacks = useRef({ step, draw });

  useEffect(() => {
    callbacks.current = { step, draw };
  });

  // Both canvases at the size they are shown, in CSS pixels, with the screen's own resolution
  const layers = useCallback((): { front: Layer; back: Layer } | null => {
    const canvas = ref.current;
    const front = canvas?.getContext("2d");
    trails.current ??= document.createElement("canvas").getContext("2d");
    const back = trails.current;
    if (!canvas || !front || !back) return null;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    for (const { canvas: target } of [front, back]) {
      const w = Math.round(width * ratio);
      const h = Math.round(height * ratio);
      if (target.width !== w || target.height !== h) {
        target.width = w;
        target.height = h;
      }
    }
    front.setTransform(ratio, 0, 0, ratio, 0, 0);
    back.setTransform(ratio, 0, 0, ratio, 0, 0);
    const color = getComputedStyle(canvas).color;
    return {
      front: { ctx: front, width, height, color },
      back: { ctx: back, width, height, color },
    };
  }, []);

  const paint = useCallback(() => {
    const both = layers();
    if (!both) return;
    const { ctx, width, height } = both.front;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);
    if (width && height) ctx.drawImage(both.back.ctx.canvas, 0, 0, width, height);
    callbacks.current.draw(both.front);
  }, [layers]);

  const advance = useCallback(
    (seconds: number) => {
      const both = layers();
      if (!both) return;
      const { ctx, width, height } = both.back;
      sinceFade.current += seconds;
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = fade;
      while (sinceFade.current >= FADE_EVERY) {
        sinceFade.current -= FADE_EVERY;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.globalCompositeOperation = "source-over";
      callbacks.current.step(seconds, both.back);
    },
    [layers, fade],
  );

  /** Wipes the trails */
  const clear = useCallback(() => {
    const both = layers();
    both?.back.ctx.clearRect(0, 0, both.back.width, both.back.height);
  }, [layers]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const resize = new ResizeObserver(paint);
    resize.observe(canvas);
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributes: true });
    const intersection = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.35,
    });
    intersection.observe(canvas);
    return () => {
      resize.disconnect();
      theme.disconnect();
      intersection.disconnect();
    };
  }, [paint]);

  useEffect(() => {
    if (!running || !visible) return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      // A background tab or a slow frame pauses the motion instead of jumping ahead
      advance(Math.min(Math.max(now - last, 0) / 1000, 0.05));
      last = now;
      paint();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running, visible, advance, paint]);

  return { ref, paint, clear, visible };
}
