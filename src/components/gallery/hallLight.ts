// The hall has no lamps of its own: the photos light it. Each one gives off a blurred, livelier copy of its own
// colours, onto the air behind it and the floor below it. Painted tiny and stretched, so it costs next to nothing.

const CELLS = 6;
const GLOW = 64;
/** Screen pixels to one pixel of the painted light */
export const COARSE = 14;

export interface Lamp {
  glow: HTMLCanvasElement;
  /** Middle of the photo, the floor under it and the size of its light, in screen pixels */
  x: number;
  y: number;
  floor: number;
  size: number;
  /** 0 to 1 */
  power: number;
}

const canvasOf = (size: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  return canvas;
};

export function glowOf(photo: HTMLImageElement): HTMLCanvasElement | null {
  const small = canvasOf(CELLS);
  const s = small.getContext("2d", { willReadFrequently: true });
  const glow = canvasOf(GLOW);
  const g = glow.getContext("2d");
  if (!s || !g || !photo.naturalWidth) return null;

  s.imageSmoothingQuality = "high";
  s.drawImage(photo, 0, 0, CELLS, CELLS);
  let cells: ImageData;
  try {
    cells = s.getImageData(0, 0, CELLS, CELLS);
  } catch {
    // A photo from another origin can be shown, but its colours can't be read
    return null;
  }
  const d = cells.data;
  for (let i = 0; i < d.length; i += 4) {
    const rgb = [d[i], d[i + 1], d[i + 2]];
    const grey = (rgb[0] + rgb[1] + rgb[2]) / 3;
    const top = Math.max(...rgb, 1);
    const colour = (top - Math.min(...rgb)) / top;
    const lively = rgb.map((v) => Math.max(0, grey + (v - grey) * 2.4));
    // Colour carries the light: a shirt or a sign shines, a white wall stays quiet, a night shot still glows a little
    const shine =
      (255 / Math.max(...lively, 1)) *
      (0.2 + 0.8 * Math.min(1, colour * 1.7)) *
      (0.35 + (0.65 * top) / 255);
    for (let c = 0; c < 3; c++) d[i + c] = lively[c] * shine;
  }
  s.putImageData(cells, 0, 0);

  g.imageSmoothingQuality = "high";
  g.drawImage(small, 0, 0, GLOW, GLOW);
  const fade = g.createRadialGradient(GLOW / 2, GLOW / 2, 0, GLOW / 2, GLOW / 2, GLOW / 2);
  // A soft shoulder and a long tail, or the edge of the light shows as a ring
  for (const [at, alpha] of [
    [0, 1],
    [0.25, 0.78],
    [0.5, 0.36],
    [0.75, 0.09],
    [1, 0],
  ]) {
    fade.addColorStop(at, `rgb(0 0 0 / ${alpha})`);
  }
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = fade;
  g.fillRect(0, 0, GLOW, GLOW);
  return glow;
}

export function paintHall(canvas: HTMLCanvasElement, width: number, height: number, lamps: Lamp[]) {
  const w = Math.max(1, Math.round(width / COARSE));
  const h = Math.max(1, Math.round(height / COARSE));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
  ctx.globalCompositeOperation = "lighter";
  for (const { glow, x, y, floor, size, power } of lamps) {
    if (power <= 0) continue;
    ctx.globalAlpha = Math.min(power * 0.72, 1);
    ctx.drawImage(glow, x - size / 2, y - size / 2, size, size);
    // Flat on the floor, wider than the photo
    ctx.globalAlpha = Math.min(power * 0.9, 1);
    ctx.drawImage(glow, x - size * 0.62, floor - size * 0.13, size * 1.24, size * 0.26);
  }
}
