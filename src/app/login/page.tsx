import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/member-forms";
import { PageHead } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { registrationEnabled } from "@/lib/server/config";
import { getPool } from "@/lib/server/db";
import { currentMember } from "@/lib/server/member-auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Member Login", robots: { index: false } };

export default async function LoginPage() {
  const pool = getPool();
  const member = pool ? await currentMember(pool).catch(() => null) : null;
  if (member) redirect("/dashboard");
  const enabled = registrationEnabled();
  return (
    <>
      <PageHead title="Member Login" lead="यह सुविधा केवल स्वीकृत सदस्यों के लिए है।" />
      <div className="bg-white py-12 sm:py-16">
        <div className="shell grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0 rounded-lg border-t-4 border-maroon-800 bg-cream p-5 sm:p-9">
            {!enabled && <p className="mb-5">सदस्य लॉगिन शीघ्र प्रारंभ होगा।</p>}
            <LoginForm enabled={enabled} />
            <p className="mt-5">पासवर्ड भूल गए? नया लिंक पाने के लिए <Link href="/contact" className="underline underline-offset-4">हमसे संपर्क करें</Link>।</p>
          </div>
          <div className="text-lg">
            <h2 className="text-3xl text-maroon-800">अभी सदस्य नहीं हैं?</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-6 marker:text-maroon-800">
              <li>सदस्यता आवेदन भरें।</li>
              <li>सदस्यता शुल्क का भुगतान करें।</li>
              <li>धाम द्वारा स्वीकृति के बाद अपना पासवर्ड बनाएँ।</li>
              <li>लॉगिन करके सदस्य पोर्टल में प्रवेश करें।</li>
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/register">सदस्य बनें</Link></Button>
              <Button asChild size="lg" variant="outline"><Link href="/register/payment">आवेदन की स्थिति देखें</Link></Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
