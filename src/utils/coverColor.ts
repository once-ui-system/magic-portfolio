import path from "node:path";

// The strongest bright colour in a cover, as "r g b" for `rgb(var(--cover-light) / 0.3)`.
// Read with sharp, which Next.js already installs for image optimization.

const BINS = 24;
const cache = new Map<string, Promise<string | undefined>>();

/** Hue, saturation and lightness, each 0 to 1. */
function toHsl(r: number, g: number, b: number): [number, number, number] {
  const [red, green, blue] = [r / 255, g / 255, b / 255];
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;
  if (!delta) return [0, 0, lightness];
  let hue = (red - green) / delta + 4;
  if (max === red) hue = ((green - blue) / delta + 6) % 6;
  else if (max === green) hue = (blue - red) / delta + 2;
  return [hue / 6, delta / (1 - Math.abs(2 * lightness - 1)), lightness];
}

function toRgb(hue: number, saturation: number, lightness: number) {
  const channel = (n: number) => {
    const k = (n + hue * 12) % 12;
    const amount = saturation * Math.min(lightness, 1 - lightness);
    return Math.round(255 * (lightness - amount * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return `${channel(0)} ${channel(8)} ${channel(4)}`;
}

/** `pixels` is raw RGB. Undefined for pictures that are (nearly) black and white. */
function strongestColor(pixels: Uint8Array) {
  const bins = Array.from({ length: BINS }, () => ({ weight: 0, x: 0, y: 0, saturation: 0 }));
  for (let i = 0; i < pixels.length; i += 3) {
    const [hue, saturation, lightness] = toHsl(pixels[i], pixels[i + 1], pixels[i + 2]);
    const chroma = saturation * (1 - Math.abs(2 * lightness - 1));
    // Colourful and bright counts for much more than colourful and dark
    const weight = chroma ** 1.5 * (0.15 + lightness) ** 1.5;
    const bin = bins[Math.floor(hue * BINS) % BINS];
    bin.weight += weight;
    bin.x += Math.cos(hue * 2 * Math.PI) * weight;
    bin.y += Math.sin(hue * 2 * Math.PI) * weight;
    bin.saturation += saturation * weight;
  }
  // Neighbouring hues belong together
  const score = bins.map(
    (bin, i) =>
      bin.weight + 0.6 * (bins[(i + 1) % BINS].weight + bins[(i + BINS - 1) % BINS].weight),
  );
  const best = bins[score.indexOf(Math.max(...score))];
  if (best.weight / (pixels.length / 3) < 0.002) return undefined;
  const hue = (Math.atan2(best.y, best.x) / (2 * Math.PI) + 1) % 1;
  return toRgb(hue, Math.min(Math.max(best.saturation / best.weight, 0.6), 0.95), 0.58);
}

async function readColor(src: string) {
  try {
    const sharp = (await import("sharp")).default;
    const file = path.join(process.cwd(), "public", decodeURI(src.split(/[?#]/)[0]));
    const { data } = await sharp(file)
      .resize(96, 54, { fit: "cover" })
      .removeAlpha()
      .toColourspace("srgb")
      .raw()
      .toBuffer({ resolveWithObject: true });
    return strongestColor(data);
  } catch {
    return undefined;
  }
}

/** The colour of an image in /public. Undefined for remote, missing or colourless images. */
export function getCoverColor(src?: string): Promise<string | undefined> {
  if (!src?.startsWith("/") || src.startsWith("//")) return Promise.resolve(undefined);
  let color = cache.get(src);
  if (!color) {
    color = readColor(src);
    cache.set(src, color);
  }
  return color;
}
