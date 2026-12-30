"use client";

import { Button } from "@once-ui-system/core";
import { useEffect, useRef, useState } from "react";
import { Figure } from "./Figure";
import { type Layer, useCanvas } from "./useCanvas";

const COUNT = 12;
const SPREAD = 0.002; // radians between the first pendulum and the last
const STEP = 1 / 240;
const G = 9.81;

// Each pendulum is four numbers: both angles from straight down, then both angular speeds
type State = [number, number, number, number];

const release = (): State[] =>
  Array.from({ length: COUNT }, (_, i) => [2 + (SPREAD * i) / (COUNT - 1), 2.4, 0, 0]);

// Arms of equal length and mass
function derive([a1, a2, v1, v2]: State): State {
  const d = a1 - a2;
  const den = 3 - Math.cos(2 * d);
  return [
    v1,
    v2,
    (-3 * G * Math.sin(a1) -
      G * Math.sin(a1 - 2 * a2) -
      2 * Math.sin(d) * (v2 * v2 + v1 * v1 * Math.cos(d))) /
      den,
    (2 * Math.sin(d) * (2 * v1 * v1 + 2 * G * Math.cos(a1) + v2 * v2 * Math.cos(d))) / den,
  ];
}

// Fourth-order Runge-Kutta: simpler methods gain or lose energy fast enough to see
function advance(state: State, dt: number): State {
  const move = (by: State, t: number) => state.map((value, i) => value + by[i] * t) as State;
  const k1 = derive(state);
  const k2 = derive(move(k1, dt / 2));
  const k3 = derive(move(k2, dt / 2));
  const k4 = derive(move(k3, dt));
  return state.map(
    (value, i) => value + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]),
  ) as State;
}

// Joint and tip in pixels
function points([a1, a2]: State, { width, height }: Layer) {
  const arm = (Math.min(width, height) / 2 - 12) / 2;
  const x = width / 2;
  const y = height / 2;
  const x1 = x + Math.sin(a1) * arm;
  const y1 = y + Math.cos(a1) * arm;
  return { x, y, x1, y1, x2: x1 + Math.sin(a2) * arm, y2: y1 + Math.cos(a2) * arm };
}

/** Pendulums released a fraction of a degree apart: they swing as one, until they don't. */
export function DoublePendulum() {
  const [running, setRunning] = useState(false);
  const states = useRef(release());
  const carry = useRef(0);
  const started = useRef(false);

  // Every tip leaves a fading trail
  const step = (seconds: number, layer: Layer) => {
    const { ctx, color } = layer;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    carry.current += seconds;
    while (carry.current >= STEP) {
      carry.current -= STEP;
      states.current = states.current.map((state) => {
        const next = advance(state, STEP);
        const from = points(state, layer);
        const to = points(next, layer);
        ctx.beginPath();
        ctx.moveTo(from.x2, from.y2);
        ctx.lineTo(to.x2, to.y2);
        ctx.stroke();
        return next;
      });
    }
  };

  const draw = (layer: Layer) => {
    const { ctx, color } = layer;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.5;
    for (const state of states.current) {
      const { x, y, x1, y1, x2, y2 } = points(state, layer);
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(x2, y2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const { ref, paint, clear, visible } = useCanvas({ running, fade: 0.05, step, draw });

  // Lets go by itself the first time it scrolls into view, unless motion is unwelcome
  useEffect(() => {
    if (!visible || started.current) return;
    started.current = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setRunning(true);
  }, [visible]);

  const restart = () => {
    states.current = release();
    carry.current = 0;
    clear();
    paint();
    setRunning(true);
  };

  return (
    <Figure
      caption="Twelve double pendulums, let go a fraction of a degree apart. They swing as one, until they don't."
      controls={
        <>
          <Button size="s" variant="secondary" onClick={() => setRunning((on) => !on)}>
            {running ? "Pause" : "Play"}
          </Button>
          <Button size="s" variant="tertiary" onClick={restart}>
            Start again
          </Button>
        </>
      }
    >
      <canvas
        ref={ref}
        role="img"
        aria-label="Simulation of twelve double pendulums released almost together. They swing as one for a few seconds, then fan out into different paths."
        style={{
          display: "block",
          width: "100%",
          aspectRatio: "3 / 2",
          color: "var(--brand-on-background-strong)",
        }}
      />
    </Figure>
  );
}
