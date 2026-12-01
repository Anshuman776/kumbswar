import { PageHead } from "@/components/layout/page-shell";
import { GalleryBrowser } from "@/components/sections/gallery";
import { getGallery } from "@/lib/gallery";

export const metadata = { title: "फोटो गैलरी", alternates: { canonical: "/gallery" } };

export default function Page() {
  return (
    <>
      <PageHead title="फोटो गैलरी" />
      <GalleryBrowser {...getGallery()} />
    </>
  );
}
