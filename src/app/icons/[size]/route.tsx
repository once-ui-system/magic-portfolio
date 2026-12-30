import { readFile } from "node:fs/promises";
import path from "node:path";
import { features, person } from "@/resources";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";

// App icons for the manifest, drawn from person.avatar at build time.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ size: "192" }, { size: "512" }];
}

async function avatarSource() {
  if (/^https?:\/\//.test(person.avatar)) return person.avatar;
  const file = await readFile(
    path.join(/* turbopackIgnore: true */ process.cwd(), "public", person.avatar),
  );
  const type = person.avatar.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
  return `data:${type};base64,${file.toString("base64")}`;
}

export async function GET(_request: Request, { params }: { params: Promise<{ size: string }> }) {
  if (!(features.installable ?? true)) notFound();
  const size = Number((await params).size);

  return new ImageResponse(
    // biome-ignore lint/a11y/useAltText: drawn into a PNG, there is no element to describe
    <img src={await avatarSource()} width={size} height={size} style={{ objectFit: "cover" }} />,
    { width: size, height: size },
  );
}
