"use client";

import { useEffect, useRef } from "react";
import styles from "./FitnessMap.module.css";

/*
 * A small differential evolution (DE/rand/1/bin) searching a fitness landscape.
 * Contours show the landscape, triangles are the population, the ringed one is
 * the best individual. Once the population settles, the peak moves and the
 * search starts over.
 *
 * Coordinates: y runs 0..1 over the height, x runs 0..aspect over the width.
 */

const POPULATION = 40;
const MUTATION = 0.55;
const CROSSOVER = 0.9;

const GENERATION_MS = 720;
const MOVE_MS = 600;
const MORPH_MS = 1100;
const REST_MS = 3600;
const SETTLED_SPREAD = 0.05;
const MAX_GENERATIONS = 60;

const LEVELS = 16;
const CELL = 8;

type Point = { x: number; y: number };
type Peak = Point & { height: number; wide: number; tall: number; turn: number };
type Agent = { from: Point; to: Point; fitness: number; heading: number };

// Peak positions are fractions of the map. The first peak is the optimum.
const TERRAIN: Peak[] = [
  { x: 0.79, y: 0.42, height: 1, wide: 0.23, tall: 0.17, turn: 0.5 },
  { x: 0.58, y: 0.8, height: 0.5, wide: 0.2, tall: 0.12, turn: -0.4 },
  { x: 0.97, y: 0.86, height: 0.52, wide: 0.17, tall: 0.14, turn: 0.2 },
  { x: 0.56, y: 0.16, height: 0.44, wide: 0.19, tall: 0.12, turn: 0.3 },
  { x: 0.32, y: 0.42, height: 0.34, wide: 0.26, tall: 0.14, turn: -0.2 },
  { x: 0.08, y: 0.86, height: 0.36, wide: 0.24, tall: 0.16, turn: 0.6 },
  { x: 0.1, y: 0.08, height: 0.3, wide: 0.22, tall: 0.13, turn: 0 },
];

const OPTIMA: Point[] = [
  { x: 0.79, y: 0.42 },
  { x: 0.65, y: 0.64 },
  { x: 0.88, y: 0.66 },
  { x: 0.7, y: 0.3 },
];

const ease = (t: number) => 1 - (1 - t) ** 3;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (value: number, max: number) => Math.min(Math.max(value, 0.02), max - 0.02);

export function FitnessMap() {
  const rootRef = useRef<HTMLDivElement>(null);
  const terrainRef = useRef<HTMLCanvasElement>(null);
  const agentsRef = useRef<HTMLCanvasElement>(null);
  const generationRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const terrainCanvas = terrainRef.current;
    const agentsCanvas = agentsRef.current;
    const terrain = terrainCanvas?.getContext("2d");
    const layer = agentsCanvas?.getContext("2d");
    if (!root || !terrainCanvas || !agentsCanvas || !terrain || !layer) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tint = document.createElement("canvas");
    const peaks = TERRAIN.map((peak) => ({ ...peak }));

    let width = 0;
    let height = 0;
    let aspect = 1;
    let colors = { line: "", tint: "", agent: "", best: "" };

    let agents: Agent[] = [];
    let best = 0;
    let previousBest = 0;
    let generation = 0;
    let optimum = 0;
    let steppedAt = 0;
    let restingSince = 0;
    let morph: { from: Point; to: Point; start: number } | null = null;
    let frame = 0;

    const fitness = (x: number, y: number) => {
      let sum = 0;
      for (const peak of peaks) {
        const dx = x - peak.x * aspect;
        const dy = y - peak.y;
        const cos = Math.cos(peak.turn);
        const sin = Math.sin(peak.turn);
        const u = (dx * cos + dy * sin) / peak.wide;
        const v = (dy * cos - dx * sin) / peak.tall;
        sum += peak.height * Math.exp(-0.5 * (u * u + v * v));
      }
      // A little roughness keeps the contours from looking like perfect ellipses.
      return sum + 0.035 * Math.sin(5.1 * x + 1.3) * Math.cos(6.3 * y + 2.1 * x);
    };

    const drawTerrain = () => {
      const columns = Math.ceil(width / CELL);
      const rows = Math.ceil(height / CELL);
      const field = new Float32Array((columns + 1) * (rows + 1));

      for (let row = 0; row <= rows; row++) {
        for (let column = 0; column <= columns; column++) {
          field[row * (columns + 1) + column] = fitness(
            (column * CELL) / height,
            (row * CELL) / height,
          );
        }
      }

      terrain.clearRect(0, 0, width, height);

      // Stepped tint, one step per contour interval.
      tint.width = columns + 1;
      tint.height = rows + 1;
      const tintContext = tint.getContext("2d");
      if (tintContext) {
        const [red, green, blue] = colors.tint.split(",").map(Number);
        const image = tintContext.createImageData(columns + 1, rows + 1);
        field.forEach((value, index) => {
          const step = Math.max(0, Math.floor(value * LEVELS) / LEVELS);
          image.data.set([red, green, blue, Math.min(step, 1.1) * 58], index * 4);
        });
        tintContext.putImageData(image, 0, 0);
        terrain.drawImage(tint, -CELL / 2, -CELL / 2, tint.width * CELL, tint.height * CELL);
      }

      // Marching squares.
      for (let level = 1; level <= LEVELS * 1.15; level++) {
        const threshold = level / LEVELS;
        const isIndexLine = level % 4 === 0;
        terrain.beginPath();

        for (let row = 0; row < rows; row++) {
          for (let column = 0; column < columns; column++) {
            const index = row * (columns + 1) + column;
            const a = field[index];
            const b = field[index + 1];
            const c = field[index + columns + 2];
            const d = field[index + columns + 1];
            const code =
              (a > threshold ? 8 : 0) |
              (b > threshold ? 4 : 0) |
              (c > threshold ? 2 : 0) |
              (d > threshold ? 1 : 0);
            if (code === 0 || code === 15) continue;

            const x = column * CELL;
            const y = row * CELL;
            const cut = (from: number, to: number) => ((threshold - from) / (to - from)) * CELL;
            const top: [number, number] = [x + cut(a, b), y];
            const right: [number, number] = [x + CELL, y + cut(b, c)];
            const bottom: [number, number] = [x + cut(d, c), y + CELL];
            const left: [number, number] = [x, y + cut(a, d)];
            const segment = (p: [number, number], q: [number, number]) => {
              terrain.moveTo(p[0], p[1]);
              terrain.lineTo(q[0], q[1]);
            };

            if (code === 1 || code === 14) segment(left, bottom);
            else if (code === 2 || code === 13) segment(bottom, right);
            else if (code === 3 || code === 12) segment(left, right);
            else if (code === 4 || code === 11) segment(top, right);
            else if (code === 6 || code === 9) segment(top, bottom);
            else if (code === 7 || code === 8) segment(left, top);
            else if (code === 5) {
              segment(left, top);
              segment(bottom, right);
            } else {
              segment(left, bottom);
              segment(top, right);
            }
          }
        }

        terrain.lineWidth = isIndexLine ? 1.5 : 0.75;
        terrain.strokeStyle = `rgba(${colors.line}, ${isIndexLine ? 0.62 : 0.36})`;
        terrain.stroke();
      }
    };

    const position = (agent: Agent, t: number): Point => ({
      x: mix(agent.from.x, agent.to.x, t),
      y: mix(agent.from.y, agent.to.y, t),
    });

    const drawAgents = (now: number) => {
      const t = reducedMotion ? 1 : ease(Math.min((now - steppedAt) / MOVE_MS, 1));
      // The ring changes hands only once the new leader has arrived.
      const shown = t < 1 ? previousBest : best;
      layer.clearRect(0, 0, width, height);

      const triangle = (point: Point, size: number, heading: number, color: string) => {
        layer.save();
        layer.translate(point.x * height, point.y * height);
        layer.rotate(heading);
        layer.beginPath();
        layer.moveTo(size, 0);
        layer.lineTo(-size * 0.75, size * 0.8);
        layer.lineTo(-size * 0.75, -size * 0.8);
        layer.closePath();
        layer.fillStyle = color;
        layer.fill();
        layer.restore();
      };

      agents.forEach((agent, index) => {
        const point = position(agent, t);

        if (t < 1) {
          layer.globalAlpha = 0.45 * (1 - t);
          layer.beginPath();
          layer.moveTo(agent.from.x * height, agent.from.y * height);
          layer.lineTo(point.x * height, point.y * height);
          layer.strokeStyle = colors.agent;
          layer.lineWidth = 1.25;
          layer.stroke();
          layer.globalAlpha = 1;
        }

        if (index !== shown) triangle(point, 7, agent.heading, colors.agent);
      });

      const leader = agents[shown];
      if (!leader) return;
      const point = position(leader, t);
      triangle(point, 11, leader.heading, colors.best);
      layer.beginPath();
      layer.arc(point.x * height, point.y * height, 21, 0, Math.PI * 2);
      layer.strokeStyle = colors.best;
      layer.lineWidth = 1.75;
      layer.stroke();
    };

    const rank = () => {
      best = agents.reduce(
        (winner, agent, index) => (agent.fitness > agents[winner].fitness ? index : winner),
        0,
      );
    };

    const showGeneration = () => {
      if (generationRef.current) generationRef.current.textContent = String(generation);
    };

    const scatter = (now: number) => {
      agents = Array.from({ length: POPULATION }, (_, index) => {
        const to = { x: Math.random() * aspect, y: Math.random() };
        const from = agents[index]?.to ?? to;
        return {
          from,
          to,
          fitness: fitness(to.x, to.y),
          heading: Math.atan2(to.y - from.y, to.x - from.x),
        };
      });
      generation = 0;
      restingSince = 0;
      steppedAt = now;
      rank();
      previousBest = best;
      showGeneration();
    };

    const evolve = (now: number) => {
      const pick = () => agents[Math.floor(Math.random() * POPULATION)].to;

      agents = agents.map((agent) => {
        const a = pick();
        const b = pick();
        const c = pick();
        const always = Math.random() < 0.5 ? "x" : "y";
        const trial = { ...agent.to };
        if (always === "x" || Math.random() < CROSSOVER)
          trial.x = clamp(a.x + MUTATION * (b.x - c.x), aspect);
        if (always === "y" || Math.random() < CROSSOVER)
          trial.y = clamp(a.y + MUTATION * (b.y - c.y), 1);

        const score = fitness(trial.x, trial.y);
        const improved = score >= agent.fitness;
        const to = improved ? trial : agent.to;
        return {
          from: agent.to,
          to,
          fitness: improved ? score : agent.fitness,
          heading: improved
            ? Math.atan2(to.y - agent.to.y, to.x - agent.to.x)
            : agent.heading,
        };
      });

      generation += 1;
      steppedAt = now;
      previousBest = best;
      rank();
      showGeneration();
    };

    const isSettled = () => {
      const leader = agents[best].to;
      const spread =
        agents.reduce(
          (sum, agent) => sum + Math.hypot(agent.to.x - leader.x, agent.to.y - leader.y),
          0,
        ) / POPULATION;
      return spread < SETTLED_SPREAD || generation >= MAX_GENERATIONS;
    };

    /** Positions or peaks changed under the population, so its scores are stale. */
    const rescore = () => {
      for (const agent of agents) agent.fitness = fitness(agent.to.x, agent.to.y);
      if (agents.length) rank();
    };

    const settle = () => {
      scatter(0);
      while (!isSettled()) evolve(0);
      drawAgents(0);
    };

    const movePeak = (to: Point, now: number) => {
      if (reducedMotion) {
        Object.assign(peaks[0], to);
        drawTerrain();
        settle();
        return;
      }
      morph = { from: { x: peaks[0].x, y: peaks[0].y }, to, start: now };
      scatter(now);
    };

    const tick = (now: number) => {
      if (morph) {
        const t = Math.min((now - morph.start) / MORPH_MS, 1);
        peaks[0].x = mix(morph.from.x, morph.to.x, ease(t));
        peaks[0].y = mix(morph.from.y, morph.to.y, ease(t));
        drawTerrain();
        if (t === 1) {
          morph = null;
          rescore();
        }
      } else if (restingSince) {
        if (now - restingSince > REST_MS) {
          optimum = (optimum + 1) % OPTIMA.length;
          movePeak(OPTIMA[optimum], now);
        }
      } else if (now - steppedAt > GENERATION_MS) {
        if (isSettled()) restingSince = now;
        else evolve(now);
      }

      drawAgents(now);
      frame = requestAnimationFrame(tick);
    };

    const readColors = () => {
      const style = getComputedStyle(root);
      colors = {
        line: style.getPropertyValue("--map-line").trim(),
        tint: style.getPropertyValue("--map-tint").trim(),
        agent: style.getPropertyValue("--map-agent").trim(),
        best: style.getPropertyValue("--map-best").trim(),
      };
    };

    const resize = () => {
      const box = root.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const previousAspect = aspect;

      width = box.width;
      height = box.height;
      aspect = width / height;

      for (const canvas of [terrainCanvas, agentsCanvas]) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      terrain.setTransform(ratio, 0, 0, ratio, 0, 0);
      layer.setTransform(ratio, 0, 0, ratio, 0, 0);

      const stretch = aspect / previousAspect;
      for (const agent of agents) {
        agent.from = { x: agent.from.x * stretch, y: agent.from.y };
        agent.to = { x: agent.to.x * stretch, y: agent.to.y };
      }
      rescore();
      drawTerrain();
      if (!agents.length) {
        if (reducedMotion) settle();
        else scatter(performance.now());
      }
      drawAgents(performance.now());
    };

    const onPointer = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      movePeak(
        {
          x: (event.clientX - box.left) / box.width,
          y: (event.clientY - box.top) / box.height,
        },
        performance.now(),
      );
    };

    readColors();
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);

    const themeObserver = new MutationObserver(() => {
      readColors();
      drawTerrain();
      drawAgents(performance.now());
    });
    themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    // Only animate while the map is on screen.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !reducedMotion) frame = requestAnimationFrame(tick);
    });
    visibility.observe(root);

    root.addEventListener("click", onPointer as EventListener);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      visibility.disconnect();
      root.removeEventListener("click", onPointer as EventListener);
    };
  }, []);

  return (
    <>
      <div ref={rootRef} className={styles.map} aria-hidden>
        <canvas ref={terrainRef} className={styles.canvas} />
        <canvas ref={agentsRef} className={styles.canvas} />
      </div>
      <p className={styles.caption} aria-hidden>
        Differential evolution, generation <span ref={generationRef}>0</span>. Click the map to move
        the peak.
      </p>
    </>
  );
}
