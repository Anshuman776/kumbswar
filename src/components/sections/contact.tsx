import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { SectionHeading } from "@/components/decor/ornaments";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { contactInfo } from "@/lib/server/config";

export function Contact() {
  const info = contactInfo();
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Amilia, Dandupur, Prayagraj, Uttar Pradesh")}`;
  const rows = [
    { Icon: MapPin, term: "पता", label: site.address, href: undefined },
    { Icon: Phone, term: "मोबाइल", ...info.phone },
    { Icon: Mail, term: "Email", ...info.email },
    { Icon: Globe, term: "Website", ...info.website },
  ];
  return (
    <section id="contact" className="bg-cream py-18 sm:py-24">
      <div className="shell grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0">
          <SectionHeading title="संपर्क करें" />
          <p className="mt-6 font-display text-2xl text-maroon-800">ॐ {site.name}</p>
          <dl className="mt-4 space-y-3 text-lg">
            {rows.map(({ Icon, term, label, href }) => (
              <div key={term} className="flex gap-3">
                <dt><Icon aria-hidden className="mt-1.5 size-5 text-saffron-deep" /><span className="sr-only">{term}</span></dt>
                <dd className="min-w-0 [overflow-wrap:anywhere]">{href ? <a href={href} className="underline decoration-gold underline-offset-4 hover:text-maroon-700">{label}</a> : label}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 grid min-h-56 w-full sm:aspect-[16/9] overflow-hidden rounded-md border border-line bg-ivory">
            {info.mapEmbedUrl ? (
              <iframe src={info.mapEmbedUrl} title="Google Maps पर धाम का स्थान" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="size-full" />
            ) : (
              <div className="flex flex-col items-center justify-center gap-4 p-5 text-center">
                <MapPin aria-hidden className="size-9 text-saffron-deep" />
                <p>{site.address}</p>
                <Button asChild variant="outline"><a href={mapsLink} target="_blank" rel="noopener noreferrer">Google Maps पर देखें</a></Button>
              </div>
            )}
          </div>
        </div>
        <div className="lg:pt-18"><ContactForm /></div>
      </div>
    </section>
  );
}
