"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { SectionHeading } from "@/components/decor/ornaments";
import type { GalleryPhoto } from "@/lib/gallery";
import { cn } from "@/lib/utils";

const ALL = "सभी";
const iconButton = "grid size-12 cursor-pointer place-items-center rounded-full bg-maroon-950/80 text-ivory hover:bg-maroon-800";

export function Gallery({ categories, photos }: { categories: string[]; photos: GalleryPhoto[] }) {
  const [filter, setFilter] = useState(ALL);
  const [index, setIndex] = useState<number | null>(null);
  const shown = filter === ALL ? photos : photos.filter((p) => p.category === filter);
  const active = index === null ? undefined : shown[index];
  const step = (d: number) => setIndex((i) => (i === null ? null : (i + d + shown.length) % shown.length));

  return (
    <section id="gallery" className="bg-maroon-900 py-18 text-ivory sm:py-24">
      <div className="shell">
        <SectionHeading light title="फोटो गैलरी" />
        <div role="group" aria-label="श्रेणी चुनें" className="mt-7 flex flex-wrap gap-2">
          {[ALL, ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
              className={cn("min-h-11 cursor-pointer rounded-md border px-4 py-1.5 transition-colors", filter === c ? "border-gold-light bg-gold-light text-maroon-950" : "border-gold/50 text-cream hover:bg-maroon-800")}
            >
              {c}
            </button>
          ))}
        </div>
        <ul className={cn("mt-8 gap-3 sm:gap-4", filter === ALL ? "columns-2 lg:columns-4" : "grid grid-cols-2 items-start lg:grid-cols-3")}>
          {shown.map((p, i) => (
            <li key={p.src} className="mb-3 break-inside-avoid sm:mb-4">
              <button type="button" onClick={() => setIndex(i)} aria-label={`${p.alt} — बड़ा करके देखें`} className="group block w-full cursor-zoom-in overflow-hidden rounded-md">
                <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(min-width: 1024px) 400px, 46vw" className="w-full transition-transform duration-500 group-hover:scale-103" />
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-cream">गैलरी के वर्तमान चित्र प्रतीकात्मक हैं। धाम के कार्यक्रमों के चित्र शीघ्र जोड़े जाएँगे।</p>
      </div>
      <Dialog.Root open={Boolean(active)} onOpenChange={(o) => !o && setIndex(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/90" />
          <Dialog.Content
            aria-describedby={undefined}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") step(1);
              if (e.key === "ArrowLeft") step(-1);
            }}
            className="fixed inset-0 z-50 flex flex-col p-3 text-ivory sm:p-6"
          >
            {active && (
              <>
                <div className="relative min-h-0 flex-1">
                  <Image key={active.src} src={active.src} alt={active.alt} fill sizes="100vw" className="object-contain" />
                </div>
                <div className="flex items-center justify-between gap-4 pt-3">
                  <button type="button" onClick={() => step(-1)} aria-label="पिछला चित्र" className={iconButton}><ChevronLeft aria-hidden /></button>
                  <div className="text-center">
                    <Dialog.Title className="text-xl">{active.alt}</Dialog.Title>
                    <p className="text-sm text-cream">{active.category}{active.representative && " | प्रतीकात्मक चित्र"}</p>
                  </div>
                  <button type="button" onClick={() => step(1)} aria-label="अगला चित्र" className={iconButton}><ChevronRight aria-hidden /></button>
                </div>
              </>
            )}
            <Dialog.Close aria-label="बंद करें" className={cn(iconButton, "absolute top-3 right-3 sm:top-6 sm:right-6")}><X aria-hidden /></Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
