import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "@/components/decor/ornaments";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { contactInfo } from "@/lib/server/config";

export function ContactStrip() {
  const { phone, email } = contactInfo();
  return (
    <section className="bg-white py-18 sm:py-24">
      <div className="shell grid gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading title="संपर्क करें" />
          <Button asChild size="lg" className="mt-6"><Link href="/contact">संदेश भेजें</Link></Button>
        </div>
        <ul className="space-y-4 text-lg lg:self-end [&_svg]:mt-1.5 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-maroon-800 *:flex *:gap-3">
          <li><MapPin aria-hidden />{site.address}</li>
          <li><Phone aria-hidden />{phone.href ? <a href={phone.href} className="underline underline-offset-4">{phone.label}</a> : phone.label}</li>
          <li><Mail aria-hidden /><a href={email.href} className="min-w-0 underline underline-offset-4 [overflow-wrap:anywhere]">{email.label}</a></li>
        </ul>
      </div>
    </section>
  );
}
