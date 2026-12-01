import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";

export const metadata = { title: "सदस्य विवरण", alternates: { canonical: "/members" } };

export default function MembersPage() {
  return (
    <PageShell title="सदस्य विवरण">
      <p>अभी कोई सदस्य विवरण प्रकाशित नहीं है।</p>
      <p>यहाँ केवल उन्हीं स्वीकृत सदस्यों का नाम और चित्र दिखाया जाएगा जिन्होंने इसकी सहमति दी हो। मोबाइल नंबर, ईमेल, पता और पहचान दस्तावेज़ कभी प्रकाशित नहीं किए जाते।</p>
      <p><Link href="/register">सदस्य बनें</Link></p>
    </PageShell>
  );
}
