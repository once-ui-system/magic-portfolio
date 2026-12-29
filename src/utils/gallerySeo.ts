import { baseURL, gallery, license, person, protectedRoutes, routes } from "@/resources";
import { getImageDimensions } from "@/utils/imageDimensions";
import { isProtectedPath } from "@/utils/protectedPath";

/** The gallery is public: switched on in `routes` and not behind a password. */
export const galleryIsPublic = () =>
  routes["/gallery"] === true && !isProtectedPath("/gallery", protectedRoutes);

const absolute = (src: string) => (/^https?:\/\//.test(src) ? src : `${baseURL}${src}`);

/** The license page's address, when it's switched on and anyone can read it. */
const licenseUrl = () =>
  routes["/license"] === true && !isProtectedPath(license.path, protectedRoutes)
    ? `${baseURL}${license.path}`
    : null;

/** ImageGallery JSON-LD for /gallery: every photo with its size, creator, credit and copyright. */
export async function galleryStructuredData() {
  const dimensions = await getImageDimensions(gallery.images.map((image) => image.src));
  const notice = gallery.copyrightNotice ?? ((year: string) => `© ${year} ${person.name}`);
  const creator = { "@type": "Person", name: person.name, url: baseURL };
  const terms = licenseUrl();

  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    "@id": `${baseURL}${gallery.path}#gallery`,
    url: `${baseURL}${gallery.path}`,
    name: gallery.title,
    description: gallery.description,
    author: creator,
    image: gallery.images.map((image) => ({
      "@type": "ImageObject",
      contentUrl: absolute(image.src),
      url: absolute(image.src),
      name: image.title || image.alt,
      caption: image.alt,
      ...(dimensions[image.src] && {
        width: dimensions[image.src].width,
        height: dimensions[image.src].height,
      }),
      ...(image.year && { dateCreated: image.year }),
      creator,
      creditText: person.name,
      ...(terms && { license: terms, acquireLicensePage: `${terms}#request` }),
      copyrightNotice: notice(image.year || String(new Date().getFullYear())),
    })),
  };
}

/** JSON for a <script> tag: `<` escaped, so text in the content can't close the tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
