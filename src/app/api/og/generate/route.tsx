import { ImageResponse } from "next/og";
import { person } from "@/resources";

export const runtime = "nodejs";

/** Returns undefined when Google Fonts is unreachable, so the image still renders. */
async function loadFont(family: string) {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family}`)).text();
    const url = css.match(/src: url\((.+)\) format\('(opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : undefined;
  } catch {
    return undefined;
  }
}

export async function GET(request: Request) {
  const title = new URL(request.url).searchParams.get("title") || person.name;
  const font = await loadFont("Be+Vietnam+Pro:wght@700");
  const titleSize = title.length > 110 ? 48 : title.length > 60 ? 58 : 76;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "72px 80px",
        background: "#0a2a43",
        color: "#ffffff",
      }}
    >
      <svg width="320" height="64" viewBox="0 0 80 16">
        <path d="M1 1V15H15Z" fill="#3fb6ff" />
        <path d="M24 0L32 8L24 16L16 8Z" fill="#17a673" />
        <path d="M37 3H48L43 13H32Z" fill="#ffc93c" />
        <path d="M49 1H63L49 15H63Z" fill="#ff7a66" />
        <path d="M66 2H78V14H66Z" fill="#e07bb0" />
      </svg>
      <div
        style={{
          fontSize: titleSize,
          lineHeight: 1.18,
          letterSpacing: "-0.03em",
          textWrap: "balance",
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 30 }}>
        <span>{person.name}</span>
        <span style={{ color: "#b5cad9" }}>{person.role}</span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: font && [{ name: "Be Vietnam Pro", data: font, style: "normal", weight: 700 }],
    },
  );
}
