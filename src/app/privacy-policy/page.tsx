import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";

export const metadata = { title: "Privacy Policy | गोपनीयता नीति", alternates: { canonical: "/privacy-policy" } };

export default function PrivacyPage() {
  return (
    <PageShell title="गोपनीयता नीति">
      <h2>हम कौन-सी जानकारी लेते हैं</h2>
      <p>सदस्यता, संपर्क और सहयोग फ़ॉर्म में आपके द्वारा दी गई जानकारी: नाम, मोबाइल नंबर, ईमेल, पता, सेवा क्षेत्र, सहयोग राशि और संदेश।</p>
      <h2>जानकारी का उपयोग</h2>
      <p>इसका उपयोग आपके आवेदन या संदेश का उत्तर देने तथा सहयोग का लेखा और रसीद तैयार करने के लिए किया जाता है।</p>
      <h2>भुगतान</h2>
      <p>ऑनलाइन भुगतान Razorpay के माध्यम से होता है। आपके कार्ड, UPI या बैंक की जानकारी इस वेबसाइट पर संग्रहित नहीं होती।</p>
      <h2>आपके अधिकार</h2>
      <p>अपनी जानकारी देखने, सुधारने या हटाने का अनुरोध करने के लिए <Link href="/#contact">हमसे संपर्क करें</Link>। लेखा संबंधी अभिलेख कानून के अनुसार रखे जा सकते हैं।</p>
    </PageShell>
  );
}
