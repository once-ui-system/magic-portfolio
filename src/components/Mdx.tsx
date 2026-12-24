import type { ReactNode } from "react";
import Image from "next/image";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getImageSize } from "@/lib/images";
import styles from "./Mdx.module.css";

function Media({ src, alt }: { src: string; alt: string }) {
  return (
    <figure className={styles.media}>
      <Image src={src} alt={alt} {...getImageSize(src)} sizes="(max-width: 48rem) 100vw, 46rem" />
    </figure>
  );
}

const components = {
  // Images in .mdx files: <Column><Media src="/images/..." alt="..." /></Column>
  Column: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Media,
  img: Media,
};

export function Mdx({ source, lang }: { source: string; lang?: string }) {
  return (
    <div className={styles.prose} lang={lang}>
      <MDXRemote source={source} components={components} />
    </div>
  );
}
