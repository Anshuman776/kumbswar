import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { contactInfo } from "@/lib/server/config";

export function ContactInfo() {
  const info = contactInfo();
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Amilia, Dandupur, Prayagraj, Uttar Pradesh")}`;
  const rows = [
    { Icon: MapPin, term: "पता", label: site.address, href: undefined },
    { Icon: Phone, term: "मोबाइल", ...info.phone },
    { Icon: Mail, term: "Email", ...info.email },
    { Icon: Globe, term: "Website", ...info.website },
  ];
  return (
    <div className="min-w-0">
      <p className="font-display text-2xl text-maroon-800">ॐ {site.name}</p>
      <dl className="mt-4 space-y-3 text-lg">
        {rows.map(({ Icon, term, label, href }) => (
          <div key={term} className="flex gap-3">
            <dt><Icon aria-hidden className="mt-1.5 size-5 text-maroon-800" /><span className="sr-only">{term}</span></dt>
            <dd className="min-w-0 [overflow-wrap:anywhere]">{href ? <a href={href} className="underline decoration-maroon-800 underline-offset-4 hover:text-maroon-950">{label}</a> : label}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 grid min-h-56 w-full sm:aspect-[16/9] overflow-hidden rounded-md border border-maroon-800 bg-ivory">
        {info.mapEmbedUrl ? (
          <iframe src={info.mapEmbedUrl} title="Google Maps पर धाम का स्थान" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="size-full" />
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 p-5 text-center">
            <MapPin aria-hidden className="size-9 text-maroon-800" />
            <p>{site.address}</p>
            <Button asChild variant="outline"><a href={mapsLink} target="_blank" rel="noopener noreferrer">Google Maps पर देखें</a></Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Contact() {
  return (
    <section id="contact" className="bg-white py-12 sm:py-16">
      <div className="shell grid gap-12 lg:grid-cols-2 lg:gap-16">
        <ContactInfo />
        <div className="min-w-0 rounded-lg border-t-4 border-maroon-800 bg-cream p-5 sm:p-9"><ContactForm /></div>
      </div>
    </section>
  );
}
