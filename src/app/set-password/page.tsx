import { PasswordForm } from "@/components/forms/member-forms";
import { PageHead } from "@/components/layout/page-shell";

export const dynamic = "force-dynamic";
export const metadata = { title: "पासवर्ड बनाएँ", robots: { index: false, follow: false } };

export default function SetPasswordPage() {
  return (
    <>
      <PageHead title="पासवर्ड बनाएँ" />
      <div className="bg-white py-12 sm:py-16"><div className="shell"><div className="max-w-xl rounded-lg border-t-4 border-maroon-800 bg-cream p-5 sm:p-9"><PasswordForm mode="link" /></div></div></div>
    </>
  );
}
