import { features } from "@/resources";
import type { ImageLoader } from "next/image";

// The widths scripts/small-images.mjs makes
const WIDTHS = [128, 384, 828, 1600, 2400];

const load: ImageLoader = ({ src, width }) => {
  // Anything the script didn't copy (SVG, remote, generated) is used as it is
  if (!/^\/images\/[^?#]+\.(jpe?g|png|webp)$/i.test(src)) return src;
  const fit = WIDTHS.find((candidate) => candidate >= width) ?? WIDTHS[WIDTHS.length - 1];
  return `/small/${fit}${src.replace(/ /g, "%20")}.webp`;
};

/**
 * next/image loader for features.smallImages. Undefined, so Next's own optimiser is used, when the
 * feature is off and in `next dev`, where no copies are made.
 */
export const smallImageLoader =
  features.smallImages && process.env.NODE_ENV === "production" ? load : undefined;
