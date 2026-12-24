import fs from "fs";
import path from "path";
import { imageSize } from "image-size";

/** Intrinsic size of a file in /public, so images reserve their space before loading. */
export function getImageSize(src: string) {
  const file = fs.readFileSync(path.join(process.cwd(), "public", src));
  const { width, height, orientation } = imageSize(file);

  // EXIF orientations 5 to 8 are stored sideways.
  return orientation && orientation >= 5 ? { width: height, height: width } : { width, height };
}
