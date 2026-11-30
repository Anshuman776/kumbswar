import type { Metadata, Viewport } from "next";
import { Noto_Sans_Devanagari, Tiro_Devanagari_Hindi } from "next/font/google";
import type { ReactNode } from "react";
import { ArchDefs } from "@/components/decor/ornaments";
import { MotionProvider } from "@/components/decor/reveal";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/server/config";
import "./globals.css";

const noto = Noto_Sans_Devanagari({ subsets: ["devanagari", "latin"], weight: "variable", variable: "--font-noto", display: "swap" });
const tiro = Tiro_Devanagari_Hindi({ subsets: ["devanagari", "latin"], weight: "400", variable: "--font-tiro", display: "swap" });

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${site.name} | ${site.nameEn}, Prayagraj`, template: `%s | ${site.name}` },
    description: `${site.descriptionHi} ${site.descriptionEn}`,
    keywords: [site.name, site.nameEn, "Kumbheshwar Mahadev", "Prayagraj temple", "Amilia Dandupur", "सनातन धर्म", "गौ सेवा", "प्रयागराज"],
    openGraph: {
      type: "website",
      locale: "hi_IN",
      alternateLocale: "en_IN",
      siteName: site.name,
      title: `${site.name} | ${site.nameEn}`,
      description: site.descriptionHi,
      images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: site.name }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#650015" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hi" className={`${noto.variable} ${tiro.variable}`} data-scroll-behavior="smooth">
      <body className="font-sans antialiased">
        <noscript><style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style></noscript>
        <a href="#main" className="sr-only z-50 rounded bg-maroon-800 px-4 py-2 text-ivory focus:not-sr-only focus:fixed focus:top-3 focus:left-3">मुख्य सामग्री पर जाएँ</a>
        <ArchDefs />
        <MotionProvider>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
