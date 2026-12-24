import { PhotoWall } from "@/components/PhotoWall";
import { getImageSize } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { gallery } from "@/resources";
import styles from "./page.module.css";

export const metadata = pageMetadata(gallery);

export default function Gallery() {
  const photos = gallery.images.map((image) => ({ ...image, ...getImageSize(image.src) }));

  return (
    <div className={`wrap ${styles.page}`}>
      <h1 className="display">{gallery.label}</h1>
      <PhotoWall photos={photos} />
    </div>
  );
}
