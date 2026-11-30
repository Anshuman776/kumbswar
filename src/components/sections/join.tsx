import { MembershipForm } from "@/components/forms/membership-form";
import { SectionHeading } from "@/components/decor/ornaments";

export function Join() {
  return (
    <section id="join" className="py-18 sm:py-24">
      <div className="shell grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
        <SectionHeading className="lg:sticky lg:top-28 lg:self-start" title="हमारे साथ जुड़ें" lead="यदि आप धर्म, सेवा एवं संस्कार के इस पावन अभियान में सहभागी बनना चाहते हैं तो सदस्य बनें।" />
        <div className="min-w-0 rounded-lg border-t-4 border-maroon-800 bg-ivory p-5 sm:p-9"><MembershipForm /></div>
      </div>
    </section>
  );
}
