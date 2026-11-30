import { Mandala, SectionHeading, Trishul } from "@/components/decor/ornaments";
import { Reveal } from "@/components/decor/reveal";
import { objectives } from "@/content/site";

export function Objectives() {
  return (
    <section id="objectives" className="relative overflow-hidden py-18 sm:py-24">
      <Mandala className="absolute -top-60 -right-60 size-[40rem] text-maroon-800/20" />
      <div className="shell relative">
        <SectionHeading title="हमारे प्रमुख उद्देश्य" />
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {objectives.map((text, i) => (
            <li key={text} className="flex">
              <Reveal delay={(i % 3) * 0.08} className="flex w-full">
                <div className="arch flex w-full bg-maroon-800 p-[2px]">
                  <div className="arch flex w-full flex-col items-center bg-ivory px-2 pt-16 pb-7 text-center sm:px-8 sm:pt-20 sm:pb-9">
                    <Trishul className="h-12 text-maroon-700 sm:h-14" />
                    <h3 className="mt-4 text-[1.1rem] text-maroon-800 sm:text-2xl">{text}</h3>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
