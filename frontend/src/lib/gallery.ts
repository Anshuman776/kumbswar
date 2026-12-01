import gallery from "@/content/gallery.json";

export type GalleryPhoto = (typeof gallery.photos)[number];

/** Single access point for gallery data; swap for a database query when the admin module exists. */
export function getGallery(): { categories: string[]; photos: GalleryPhoto[] } {
  return gallery;
}
