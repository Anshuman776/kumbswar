import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";

export const metadata = { title: "Donation Policy | सहयोग नीति", alternates: { canonical: "/donation-policy" } };

export default function DonationPolicyPage() {
  return (
    <PageShell title="सहयोग नीति">
      <p>सहयोग स्वैच्छिक है। आप बाल शिक्षा, गौ सेवा, वृक्षारोपण, धार्मिक आयोजन या गरीब सहायता में से कोई क्षेत्र चुन सकते हैं।</p>
      <h2>भुगतान की पुष्टि</h2>
      <p>सहयोग तभी प्राप्त माना जाता है जब Razorpay से भुगतान की सत्यापित पुष्टि मिल जाए। पुष्टि के बाद रसीद संख्या जारी होती है।</p>
      <h2>राशि कटने पर पुष्टि न मिले तो</h2>
      <p>कृपया दोबारा भुगतान न करें। भुगतान विवरण के साथ <Link href="/#contact">हमसे संपर्क करें</Link>।</p>
      <h2>त्रुटिपूर्ण भुगतान</h2>
      <p>भूलवश या दोहरे भुगतान की स्थिति में हमसे संपर्क करें। प्रत्येक अनुरोध की समीक्षा की जाएगी।</p>
    </PageShell>
  );
}
