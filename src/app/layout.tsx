import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { pageMetadata } from "@/lib/seo";
import { about, blog, fontVariables, gallery, home, person, work } from "@/resources";
import "./globals.css";

const pages = [about, work, blog, gallery].map(({ path, label }) => ({
  path,
  label: label.trim(),
}));

export const metadata: Metadata = pageMetadata(home);

// Runs before the first paint so the saved or system theme never flashes.
const themeScript = `
  try {
    var saved = localStorage.getItem("data-theme");
    var dark = saved === "dark" || (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  } catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header name={person.name} pages={pages} />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
