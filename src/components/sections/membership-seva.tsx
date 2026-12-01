import Link from "next/link";
import { Trishul } from "@/components/decor/ornaments";
import { Button } from "@/components/ui/button";

export function MembershipSeva() {
  return (
    <section className="bg-maroon-900 text-ivory">
      <div className="toran" />
      <div className="shell grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_.9fr] lg:gap-20">
        <div>
          <Trishul className="h-14 text-gold" />
          <h2 className="mt-4 text-[2rem] text-gold-light sm:text-[2.75rem]">हमारे साथ जुड़ें</h2>
          <p className="mt-3 max-w-xl text-lg">यदि आप धर्म, सेवा एवं संस्कार के इस पावन अभियान में सहभागी बनना चाहते हैं तो सदस्य बनें।</p>
          <Button asChild size="lg" variant="bhagwa" className="mt-7"><Link href="/register">सदस्य बनें</Link></Button>
        </div>
        <div className="lg:border-l lg:border-gold/50 lg:pl-12">
          <h2 className="text-[1.75rem] text-gold-light sm:text-4xl">सेवा एवं भोजन सेवा</h2>
          <p className="mt-3 text-lg">स्वीकृत सदस्य प्रतिदिन की सेवा और भोजन सेवा के लिए समय चुनकर अनुरोध भेज सकेंगे। प्रत्येक अनुरोध की पुष्टि धाम द्वारा की जाएगी।</p>
          <p className="mt-4 text-gold-light">ऑनलाइन सेवा बुकिंग शीघ्र आरंभ होगी।</p>
        </div>
      </div>
    </section>
  );
}
