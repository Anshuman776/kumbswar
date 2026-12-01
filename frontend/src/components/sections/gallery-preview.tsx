import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/decor/ornaments";
import { Button } from "@/components/ui/button";
import type { GalleryPhoto } from "@/lib/gallery";

export function GalleryPreview({ photos }: { photos: GalleryPhoto[] }) {
  return (
    <section className="bg-cream py-18 sm:py-24">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SectionHeading title="फोटो गैलरी" />
          <Button asChild size="lg"><Link href="/gallery">View All Gallery</Link></Button>
        </div>
        <ul className="mt-9 grid gap-5 sm:grid-cols-3">
          {photos.map((p) => (
            <li key={p.src}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                <Image src={p.src} alt={p.alt} fill sizes="(min-width: 640px) 30vw, 92vw" className="object-cover object-[50%_25%]" />
              </div>
              <p className="mt-2">{p.alt}{p.representative && " (प्रतीकात्मक चित्र)"}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
