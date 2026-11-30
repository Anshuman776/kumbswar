import Image from "next/image";
import Link from "next/link";
import { Lotus, Mandala } from "@/components/decor/ornaments";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-maroon-950 text-ivory">
      <Image src="/images/sangam-sunset.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[50%_60%] opacity-45" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-maroon-950 via-maroon-950/80 to-maroon-950/30" />
      <div className="toran" />
      <div className="shell grid items-end gap-10 pt-8 lg:min-h-[calc(100svh-6.7rem)] lg:grid-cols-[1.12fr_.88fr] lg:gap-14">
        <div className="pb-2 lg:self-center lg:py-12">
          <h1 className="text-[clamp(2.6rem,4.75vw,4.15rem)] leading-[1.22]">
            <Lotus className="mb-3 w-16 text-gold-light" />
            श्री कुम्भेश्वर महादेव धाम
            <span className="mt-1 block text-[.5em] text-gold-light">में आपका स्वागत है</span>
          </h1>
          <div className="mt-6 max-w-[36rem] space-y-4 text-[1.06rem] text-cream sm:text-lg">
            <p>भगवान शिव की असीम कृपा से संचालित श्री कुम्भेश्वर महादेव धाम आध्यात्मिक जागरण, सनातन संस्कृति के संरक्षण, शिक्षा, संस्कार एवं मानव सेवा के लिए समर्पित है।</p>
            <p>हमारा उद्देश्य समाज में धर्म, नैतिकता, राष्ट्रभक्ति एवं आध्यात्मिक चेतना का प्रसार करना है ताकि प्रत्येक व्यक्ति सुखी, समृद्ध एवं संस्कारवान जीवन जी सके।</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/#donate">सहयोग करें</Link></Button>
            <Button asChild size="lg" variant="outlineLight"><Link href="/#about">हमारे बारे में जानें</Link></Button>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[26rem] lg:max-w-[29rem]">
          <Mandala className="absolute top-1/2 left-1/2 -z-10 size-[150%] -translate-1/2 text-gold/45" />
          <div className="arch bg-gold p-[3px] pb-0">
            <div className="arch bg-maroon-900 p-2.5 pb-0">
              <div className="arch relative aspect-[4/5] lg:max-h-[74svh] lg:w-full">
                <Image src="/images/hero-shiva-sangam.jpg" alt="ध्यानमग्न भगवान शिव की प्रतिमा" fill priority sizes="(min-width: 1024px) 464px, 90vw" className="object-cover" />
                <div className="absolute inset-0 bg-linear-to-t from-maroon-950/45 via-transparent to-maroon-950/20" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
