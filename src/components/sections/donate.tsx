import { DonationForm } from "@/components/forms/donation-form";
import { Mandala, SectionHeading } from "@/components/decor/ornaments";
import { donationsEnabled } from "@/lib/server/config";

export function Donate() {
  return (
    <section id="donate" className="relative overflow-hidden bg-bhagwa-light">
      <div className="toran" />
      <Mandala className="absolute top-40 -left-40 size-[44rem] text-maroon-800/20" />
      <div className="shell relative grid gap-9 pt-12 pb-18 sm:pb-24 lg:grid-cols-[.8fr_1.2fr] lg:gap-16 lg:pt-18">
        <SectionHeading className="lg:sticky lg:top-28 lg:self-start" title="सहयोग करें" lead="आपका छोटा सा सहयोग भी धर्म, शिक्षा, संस्कार एवं जनसेवा के कार्यों को गति प्रदान करेगा।" />
        <div className="rounded-lg border-t-4 border-maroon-800 bg-ivory p-5 sm:p-9">
          <DonationForm enabled={donationsEnabled()} />
        </div>
      </div>
    </section>
  );
}
