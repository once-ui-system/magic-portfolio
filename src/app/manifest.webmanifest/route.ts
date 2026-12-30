import { blog, features, home, person, routes, style, work } from "@/resources";
import type { MetadataRoute } from "next";
import { NextResponse } from "next/server";

export const dynamic = "force-static";

// The web app manifest (features.installable). The layout links to it.
export function GET() {
  if (!(features.installable ?? true)) return new NextResponse(null, { status: 404 });

  // The splash screen and title bar colour before a page is open
  const color = style.theme === "dark" ? "#000000" : "#ffffff";

  const manifest: MetadataRoute.Manifest = {
    id: "/",
    name: person.name,
    short_name: person.firstName,
    description: home.description,
    lang: person.locale ?? "en",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: color,
    theme_color: color,
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      // Edge to edge, for launchers that cut icons to their own shape
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [work, blog]
      .filter((page) => routes[page.path as keyof typeof routes])
      .map((page) => ({ name: page.label, url: page.path })),
  };

  return NextResponse.json(manifest, {
    headers: { "Content-Type": "application/manifest+json" },
  });
}
