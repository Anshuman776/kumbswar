import Link from "next/link";
import { formatDate } from "@/lib/dates";
import { requireMember } from "@/lib/server/member-auth";

// Every page checks access itself; a layout is not re-run on client navigation.
export default async function OverviewPage() {
  const { member, pool } = await requireMember();
  const { rows } = await pool.query<{ n: number }>("SELECT count(*)::int AS n FROM membership_payments WHERE application_id = $1 AND status = 'successful'", [member.application_id]);
  return (
    <>
      <div className="grid items-center gap-6 rounded-lg border-t-4 border-maroon-800 bg-cream p-5 sm:grid-cols-[auto_1fr] sm:p-8">
        {/* eslint-disable-next-line @next/next/no-img-element -- private, authenticated image must not go through the shared optimiser cache */}
        <img src="/api/member/photo" alt="आपकी फोटो" className="h-40 w-32 rounded-md bg-white object-cover" />
        <dl className="grid gap-x-10 gap-y-4 text-lg sm:grid-cols-2">
          <div><dt className="text-base text-ink-soft">सदस्यता</dt><dd className="font-semibold">सक्रिय</dd></div>
          <div><dt className="text-base text-ink-soft">वैध</dt><dd className="font-semibold">{member.expires_at ? `${formatDate(member.expires_at)} तक` : "आजीवन"}</dd></div>
          <div><dt className="text-base text-ink-soft">सदस्य बने</dt><dd className="font-semibold">{formatDate(member.starts_at)}</dd></div>
          <div><dt className="text-base text-ink-soft">सत्यापित भुगतान</dt><dd className="font-semibold">{rows[0]?.n ?? 0} <Link href="/dashboard/subscription" className="ml-2 font-normal underline underline-offset-4">देखें</Link></dd></div>
        </dl>
      </div>
      <h2 className="mt-10 text-2xl text-maroon-800 sm:text-3xl">सेवा एवं भोजन सेवा</h2>
      <p className="mt-2 text-lg">आपकी कोई बुकिंग नहीं है। ऑनलाइन सेवा बुकिंग शीघ्र आरंभ होगी।</p>
    </>
  );
}
