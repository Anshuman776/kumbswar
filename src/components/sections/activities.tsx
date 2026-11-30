import Image from "next/image";
import { SectionHeading } from "@/components/decor/ornaments";
import { Reveal } from "@/components/decor/reveal";
import { activities } from "@/content/site";
import { cn } from "@/lib/utils";

export function Activities() {
  return (
    <section id="activities" className="py-18 sm:py-24">
      <div className="shell">
        <SectionHeading title="हमारी गतिविधियाँ" />
        <div className="mt-10 grid gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-6">
          {activities.map((a, i) => (
            <Reveal key={a.title} className={i < 2 ? "lg:col-span-3" : "lg:col-span-2"}>
              <article>
                <div className={cn("relative aspect-[16/10] overflow-hidden rounded-md", i >= 2 && "lg:aspect-[4/3]")}>
                  <Image src={a.image} alt="" fill sizes="(min-width: 1024px) 600px, (min-width: 640px) 48vw, 92vw" className="object-cover object-[50%_25%]" />
                </div>
                <h3 className="mt-5 border-b-2 border-maroon-800 pb-2 text-[1.7rem] text-maroon-800">{a.title}</h3>
                <ul className={cn("mt-3 text-lg", i < 2 && "sm:columns-2")}>
                  {a.items.map((item) => (
                    <li key={item} className="flex items-baseline gap-2.5 break-inside-avoid py-1">
                      <span aria-hidden className="size-2 shrink-0 rotate-45 bg-maroon-800" />{item}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-10 text-sm text-ink-soft">इस भाग के चित्र प्रतीकात्मक हैं।</p>
      </div>
    </section>
  );
}
