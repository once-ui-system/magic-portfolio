// Makes small WebP copies of every picture in public/images before a build, so pages don't need the
// host's image optimisation (and its quota). Runs as `prebuild`, and only does anything when
// features.smallImages is on. src/utils/smallImageLoader.ts picks the copy: keep WIDTHS in step.
import { readFile, mkdir, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const WIDTHS = [128, 384, 828, 1600, 2400];
const from = path.resolve("public/images");
const to = path.resolve("public/small");

// The config is TypeScript and this runs in plain Node, so the switch is read from its text
const config = await readFile("src/resources/once-ui.config.ts", "utf8");

if (/^\s*smallImages:\s*true\b/m.test(config)) {
  await rm(to, { recursive: true, force: true });
  const { default: sharp } = await import("sharp");
  const files = (await readdir(from, { recursive: true })).filter((file) =>
    /\.(jpe?g|png|webp)$/i.test(file),
  );

  const queue = [...files];
  await Promise.all(
    Array.from({ length: Math.max(1, os.availableParallelism() - 2) }, async () => {
      for (let file = queue.pop(); file; file = queue.pop()) {
        for (const width of WIDTHS) {
          const target = path.join(to, String(width), "images", `${file}.webp`);
          await mkdir(path.dirname(target), { recursive: true });
          await sharp(path.join(from, file), { animated: true })
            .rotate()
            .resize({ width, withoutEnlargement: true })
            .webp({ quality: 80 })
            .toFile(target);
        }
      }
    }),
  );
  console.log(`small-images: ${files.length} pictures, widths ${WIDTHS.join(", ")}`);
}
