import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";

export const metadata = { title: "Terms and Conditions | नियम एवं शर्तें", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <PageShell title="नियम एवं शर्तें">
      <p>इस वेबसाइट का उपयोग करते समय कृपया सही जानकारी दें और इसका उपयोग केवल वैध उद्देश्यों के लिए करें।</p>
      <h2>सदस्यता</h2>
      <p>आवेदन भेजने से सदस्यता स्वतः स्वीकृत नहीं होती। प्रत्येक आवेदन की समीक्षा की जाती है।</p>
      <h2>चित्र एवं सामग्री</h2>
      <p>प्रतीकात्मक चित्र उनके मूल छायाकारों के हैं और अपने-अपने लाइसेंस के अंतर्गत उपयोग किए गए हैं। विवरण <Link href="/credits">चित्र श्रेय</Link> में है।</p>
      <h2>संपर्क</h2>
      <p>किसी भी प्रश्न के लिए <Link href="/#contact">हमसे संपर्क करें</Link>।</p>
    </PageShell>
  );
}
