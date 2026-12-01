import { About } from "@/components/sections/about";
import { Activities } from "@/components/sections/activities";
import { Contact } from "@/components/sections/contact";
import { Donate } from "@/components/sections/donate";
import { Gallery } from "@/components/sections/gallery";
import { Hero } from "@/components/sections/hero";
import { Join } from "@/components/sections/join";
import { Objectives } from "@/components/sections/objectives";
import { site } from "@/content/site";
import { getGallery } from "@/lib/gallery";
import { siteUrl } from "@/lib/server/config";

// Rendered per request so keys and contact details set in the hosting panel apply at once.
export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.nameEn,
    alternateName: site.name,
    description: site.descriptionEn,
    url: siteUrl(),
    logo: `${siteUrl()}/images/logo.png`,
    address: { "@type": "PostalAddress", streetAddress: "Amilia, Dandupur", addressLocality: "Prayagraj", addressRegion: "Uttar Pradesh", addressCountry: "IN" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero />
      <Objectives />
      <About />
      <Activities />
      <Gallery {...getGallery()} />
      <Join />
      <Donate />
      <Contact />
    </>
  );
}
