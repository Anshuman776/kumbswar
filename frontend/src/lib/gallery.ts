import gallery from "@/content/gallery.json";

export type GalleryPhoto = (typeof gallery.photos)[number] & { eventDate?: string };

/** Single access point for gallery data; replaced by the gallery API in Milestone 5. */
export function getGallery(): { categories: string[]; photos: GalleryPhoto[] } {
  return gallery;
}
