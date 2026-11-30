import { PageShell } from "@/components/layout/page-shell";
import credits from "@/content/image-credits.json";

export const metadata = { title: "चित्र श्रेय", robots: { index: false } };

export default function CreditsPage() {
  return (
    <PageShell title="चित्र श्रेय">
      <p>ये चित्र Wikimedia Commons से मुक्त लाइसेंस के अंतर्गत लिए गए हैं। इनका आकार बदला गया है और कुछ को काटा या रंग-संतुलित किया गया है। भगवान शिव की प्रतिमा के चित्र की पृष्ठभूमि बदलकर संगम के सूर्यास्त का चित्र जोड़ा गया है; यह संयुक्त चित्र CC BY-SA 4.0 के अंतर्गत है। छायाकारों का इस संस्था से कोई संबंध नहीं है।</p>
      <ul className="space-y-4 text-base">
        {credits.map((c) => (
          <li key={c.file} className="border-t border-maroon-800/40 pt-3 break-words">
            <a href={c.source} rel="noopener noreferrer">{c.title}</a>
            <br />{c.author}, {c.licenseUrl ? <a href={c.licenseUrl} rel="license noopener noreferrer">{c.license}</a> : c.license}
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
