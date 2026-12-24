import { Archivo, Be_Vietnam_Pro } from "next/font/google";

/**
 * Public address of the site, used for SEO tags, the sitemap and share images.
 * On Vercel it is picked up automatically. Set NEXT_PUBLIC_SITE_URL to override it,
 * for example with a custom domain.
 */
export const baseURL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

// Both families ship a Vietnamese subset, which the book titles need.
const display = Archivo({
  variable: "--font-display",
  subsets: ["latin", "vietnamese"],
  axes: ["wdth"],
  display: "swap",
});

const text = Be_Vietnam_Pro({
  variable: "--font-text",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const fontVariables = `${display.variable} ${text.variable}`;
