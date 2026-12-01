import { About } from "@/components/sections/about";
import { Activities } from "@/components/sections/activities";
import { ContactStrip } from "@/components/sections/contact-strip";
import { GalleryPreview } from "@/components/sections/gallery-preview";
import { Hero } from "@/components/sections/hero";
import { MembershipSeva } from "@/components/sections/membership-seva";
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
      <GalleryPreview photos={getGallery().photos.slice(0, 3)} />
      <MembershipSeva />
      <ContactStrip />
    </>
  );
}
