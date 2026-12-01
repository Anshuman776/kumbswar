"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { GalleryPhoto } from "@/lib/gallery";
import { cn } from "@/lib/utils";

const PAGE = 8;
const ALL = "सभी";
const iconButton = "grid size-12 cursor-pointer place-items-center rounded-full bg-maroon-950/80 text-ivory hover:bg-maroon-800";

const formatDate = (d: string) => new Date(d).toLocaleDateString("hi-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });

export function GalleryBrowser({ categories, photos }: { categories: string[]; photos: GalleryPhoto[] }) {
  const [filter, setFilter] = useState(ALL);
  const [index, setIndex] = useState<number | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const matching = filter === ALL ? photos : photos.filter((p) => p.category === filter);
  const shown = matching.slice(0, limit);
  const active = index === null ? undefined : shown[index];
  const step = (d: number) => setIndex((i) => (i === null ? null : (i + d + shown.length) % shown.length));

  return (
    <section id="gallery" className="bg-white py-12 sm:py-16">
      <div className="shell">
        <div role="group" aria-label="श्रेणी चुनें" className="flex flex-wrap gap-2">
          {[ALL, ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => { setFilter(c); setLimit(PAGE); }}
              className={cn("min-h-11 cursor-pointer rounded-md border px-4 py-1.5 transition-colors", filter === c ? "border-maroon-800 bg-maroon-800 text-ivory" : "border-maroon-800 bg-ivory text-maroon-900 hover:bg-cream")}
            >
              {c}
            </button>
          ))}
        </div>
        <ul className={"mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"}>
          {shown.map((p, i) => (
            <li key={p.src} className="min-w-0">
              <button type="button" onClick={() => setIndex(i)} aria-label={`${p.alt} — बड़ा करके देखें`} className="group block w-full cursor-zoom-in overflow-hidden rounded-md">
                <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(min-width: 1024px) 400px, 46vw" className="aspect-[4/3] w-full object-cover object-[50%_25%] transition-transform duration-500 group-hover:scale-103" />
              </button>
              <p className="mt-2 leading-snug">{p.alt}</p>
              {p.eventDate && <time dateTime={p.eventDate} className="text-sm text-ink-soft">{formatDate(p.eventDate)}</time>}
            </li>
          ))}
        </ul>
        {matching.length === 0 && <p className="py-12 text-lg">इस श्रेणी में अभी कोई चित्र नहीं है।</p>}
        {matching.length > limit && <Button variant="outline" size="lg" className="mt-8" onClick={() => setLimit((n) => n + PAGE)}>और चित्र देखें</Button>}
        <p className="mt-4 text-sm text-ink-soft">गैलरी के वर्तमान चित्र प्रतीकात्मक हैं। धाम के कार्यक्रमों के चित्र शीघ्र जोड़े जाएँगे।</p>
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
                    <p className="text-sm text-cream">{active.category}{active.eventDate && ` | ${formatDate(active.eventDate)}`}{active.representative && " | प्रतीकात्मक चित्र"}</p>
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
