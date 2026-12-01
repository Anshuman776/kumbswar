import Link from "next/link";
import { Mandala } from "@/components/decor/ornaments";
import { site } from "@/content/site";

const links = [
  ["Privacy Policy", "/privacy-policy"],
  ["Terms and Conditions", "/terms"],
  ["Donation Policy", "/donation-policy"],
  ["Contact Us", "/contact"],
  ["सहयोग करें", "/donate"],
  ["चित्र श्रेय", "/credits"],
] as const;

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-maroon-950 text-cream">
      <div className="toran" />
      <Mandala className="absolute -bottom-72 left-1/2 size-[34rem] -translate-x-1/2 text-gold/20" />
      <div className="shell relative py-14 text-center">
        <p className="font-display text-3xl text-gold-light sm:text-4xl">ॐ हर हर महादेव ॐ</p>
        <p className="mt-3 font-display text-xl">&ldquo;धर्मो रक्षति रक्षितः&rdquo;</p>
        <nav aria-label="फुटर" className="mt-9 flex flex-wrap justify-center gap-x-7 gap-y-1">
          {links.map(([label, href]) => <Link key={href} href={href} className="py-2 underline-offset-4 hover:text-gold-light hover:underline">{label}</Link>)}
        </nav>
        <p className="mt-8 text-sm">© 2026 {site.name} | सर्वाधिकार सुरक्षित</p>
      </div>
    </footer>
  );
}
