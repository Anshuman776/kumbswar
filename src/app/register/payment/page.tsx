import { Check } from "lucide-react";
import Link from "next/link";
import { PasswordForm } from "@/components/forms/member-forms";
import { MembershipPayment } from "@/components/forms/membership-payment";
import { PageHead } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { formatPeriod } from "@/lib/dates";
import { formatInr } from "@/lib/donation";
import { donationsEnabled } from "@/lib/server/config";
import { getPool } from "@/lib/server/db";
import { currentFee, ownApplication, type Application, type Fee } from "@/lib/server/membership";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "सदस्यता शुल्क", robots: { index: false } };

async function load(): Promise<{ app: Application | null; fee: Fee | null; failed: boolean }> {
  const pool = getPool();
  if (!pool) return { app: null, fee: null, failed: false };
  try {
    const app = await ownApplication(pool);
    return { app, fee: app?.amount_paise ? { amount_paise: app.amount_paise, period_months: app.period_months } : app ? await currentFee(pool) : null, failed: false };
  } catch (e) {
    console.error("[membership] payment page failed", e instanceof Error ? e.message : e);
    return { app: null, fee: null, failed: true };
  }
}

const resultText: Record<string, string> = {
  under_review: "आपका भुगतान सत्यापित हो गया है। आपका आवेदन अब समीक्षा में है।",
  approved: "आपकी सदस्यता स्वीकृत हो गई है।",
  rejected: "आपका आवेदन स्वीकृत नहीं हुआ। जानकारी के लिए हमसे संपर्क करें।",
  suspended: "आपकी सदस्यता अभी स्थगित है। जानकारी के लिए हमसे संपर्क करें।",
};

export default async function PaymentPage() {
  const { app, fee, failed } = await load();
  const paid = app?.payment_status === "successful";
  const refunded = app?.payment_status === "refunded";
  const steps = [["आवेदन", true], ["भुगतान", paid || refunded], ["समीक्षा", app?.status === "approved" || app?.status === "rejected"]] as const;
  return (
    <>
      <PageHead title="सदस्यता शुल्क" />
      <section className="bg-white py-12 sm:py-16">
        <div className="shell text-lg">
          {!app ? (
            <div className="max-w-2xl space-y-5">
              <p>{failed ? "तकनीकी समस्या के कारण आपका आवेदन अभी नहीं दिख सका। कृपया कुछ देर बाद प्रयास करें।" : "इस ब्राउज़र में कोई आवेदन नहीं मिला। भुगतान से पहले सदस्यता आवेदन भरें। यदि आप पहले आवेदन कर चुके हैं तो हमसे संपर्क करें।"}</p>
              <div className="flex flex-wrap gap-3"><Button asChild><Link href="/register">आवेदन भरें</Link></Button><Button asChild variant="outline"><Link href="/contact">संपर्क करें</Link></Button></div>
            </div>
          ) : (
            <div className="max-w-2xl">
              <ol className="mb-8 flex flex-wrap gap-x-8 gap-y-2">
                {steps.map(([label, done]) => (
                  <li key={label} className={cn("flex items-center gap-2", done ? "font-semibold text-maroon-800" : "text-ink-soft")}>
                    <span aria-hidden className={cn("grid size-7 place-items-center rounded-full border border-maroon-800", done && "bg-maroon-800 text-ivory")}>{done && <Check className="size-4" />}</span>
                    {label}{done && <span className="sr-only"> पूर्ण</span>}
                  </li>
                ))}
              </ol>
              <div className="rounded-lg border-t-4 border-maroon-800 bg-cream p-5 sm:p-9">
                <dl className="space-y-2">
                  <div className="flex flex-wrap justify-between gap-x-6"><dt>आवेदक</dt><dd className="font-semibold [overflow-wrap:anywhere]">{app.name}</dd></div>
                  <div className="flex flex-wrap justify-between gap-x-6"><dt>आवेदन संख्या</dt><dd className="font-semibold">{app.id.slice(0, 8).toUpperCase()}</dd></div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6"><dt>सदस्यता शुल्क</dt><dd className="font-display text-3xl text-maroon-800">{fee ? <>{formatInr(fee.amount_paise / 100)} <span className="font-sans text-base text-ink">({formatPeriod(fee.period_months)})</span></> : "अभी निर्धारित नहीं"}</dd></div>
                </dl>
                <div className="mt-7 border-t-2 border-maroon-800 pt-6">
                  {app.status === "approved" ? (
                    <>
                      <p className="mb-5">{resultText.approved} {app.can_set_password ? "लॉगिन के लिए अपना पासवर्ड बनाएँ।" : ""}</p>
                      {app.can_set_password ? <PasswordForm mode="first" /> : <Button asChild size="lg"><Link href="/login">Member Login</Link></Button>}
                    </>
                  ) : refunded ? <p>आपकी राशि वापस कर दी गई है।</p>
                    : app.status !== "payment_pending" ? <p>{resultText[app.status] ?? "आपका आवेदन प्राप्त हो गया है।"}</p>
                    : !fee ? <p>आपका आवेदन सुरक्षित है। शुल्क निर्धारित होने के बाद इसी पृष्ठ से भुगतान कर सकेंगे।</p>
                    : (
                      <>
                        {!donationsEnabled() && <p className="mb-4">आपका आवेदन सुरक्षित है। ऑनलाइन भुगतान शीघ्र प्रारंभ होगा।</p>}
                        <MembershipPayment amountPaise={fee.amount_paise} enabled={donationsEnabled()} />
                        <p className="mt-4 text-base text-ink-soft">भुगतान की पुष्टि होने के बाद ही आवेदन समीक्षा में जाएगा।</p>
                      </>
                    )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
