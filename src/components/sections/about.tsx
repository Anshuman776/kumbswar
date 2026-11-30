import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/decor/ornaments";
import { Reveal } from "@/components/decor/reveal";
import { Button } from "@/components/ui/button";
import { aboutParagraphs } from "@/content/site";

export function About() {
  return (
    <section id="about" className="bg-cream py-18 sm:py-24">
      <div className="shell grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <figure>
            <div className="relative aspect-[5/4] overflow-hidden rounded-md">
              <Image src="/images/about-sangam.jpg" alt="प्रयागराज संगम पर सूर्योदय, नावें और पक्षी" fill sizes="(min-width: 1024px) 590px, 92vw" className="object-cover" />
            </div>
            <figcaption className="mt-2 text-sm text-ink-soft">प्रयागराज संगम पर सूर्योदय</figcaption>
          </figure>
        </Reveal>
        <div>
          <SectionHeading title="हमारे बारे में" />
          <div className="mt-6 space-y-4 text-lg">
            {aboutParagraphs.map((p) => <p key={p}>{p}</p>)}
          </div>
          <Button asChild size="lg" variant="maroon" className="mt-8"><Link href="/about">और जानें</Link></Button>
        </div>
      </div>
    </section>
  );
}
