import type { MetadataRoute } from "next";
import { getBooks, getPublications } from "@/lib/content";
import { about, baseURL, blog, gallery, home, work } from "@/resources";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [home, about, work, blog, gallery].map(({ path }) => ({
    url: `${baseURL}${path === "/" ? "" : path}`,
    lastModified: new Date(),
  }));

  const entries = (base: string, items: { slug: string }[]) =>
    items.map(({ slug }) => ({ url: `${baseURL}${base}/${slug}` }));

  return [...pages, ...entries(blog.path, getBooks()), ...entries(work.path, getPublications())];
}
