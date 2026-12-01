import { MembershipPayment } from "@/components/forms/membership-payment";
import { formatDate, formatPeriod } from "@/lib/dates";
import { formatInr } from "@/lib/donation";
import { donationsEnabled } from "@/lib/server/config";
import { requireMember } from "@/lib/server/member-auth";
import { currentFee } from "@/lib/server/membership";

const statusText: Record<string, string> = { not_started: "प्रारंभ नहीं", pending: "लंबित", successful: "सफल", failed: "असफल", refunded: "राशि वापस" };

export default async function SubscriptionPage() {
  const { member, pool } = await requireMember({ allowExpired: true });
  const { rows } = await pool.query<{ id: string; kind: string; amount_paise: number; period_months: number | null; status: string; at: Date }>(
    "SELECT id, kind, amount_paise, period_months, status, coalesce(paid_at, created_at) AS at FROM membership_payments WHERE application_id = $1 ORDER BY created_at DESC",
    [member.application_id],
  );
  // An already opened renewal keeps the price it was opened with.
  const open = rows.find((r) => r.kind === "renewal" && ["not_started", "pending", "failed"].includes(r.status));
  const fee = open ?? (await currentFee(pool));
  return (
    <>
      <h2 className="text-3xl text-maroon-800">सदस्यता</h2>
      {!member.active && <p className="mt-4 rounded-md border border-danger bg-[#fdeeea] px-4 py-3 text-lg font-medium text-danger">आपकी सदस्यता की अवधि समाप्त हो गई है। नवीनीकरण के बाद सदस्य सुविधाएँ फिर खुल जाएँगी।</p>}
      <p className="mt-4 text-lg">{member.expires_at ? `वैधता: ${formatDate(member.expires_at)}` : "आपकी सदस्यता आजीवन है।"}</p>
      {member.expires_at && (
        <div className="mt-6 max-w-xl rounded-lg border-t-4 border-maroon-800 bg-cream p-5 sm:p-8">
          {fee?.period_months ? (
            <>
              <p className="mb-5 text-lg">नवीनीकरण शुल्क {formatInr(fee.amount_paise / 100)} ({formatPeriod(fee.period_months)})। नई अवधि वर्तमान अवधि के अंत से जुड़ेगी।</p>
              {!donationsEnabled() && <p className="mb-4">ऑनलाइन भुगतान शीघ्र प्रारंभ होगा।</p>}
              <MembershipPayment amountPaise={fee.amount_paise} enabled={donationsEnabled()} renewal />
            </>
          ) : <p>नवीनीकरण शुल्क अभी निर्धारित नहीं है।</p>}
        </div>
      )}
      <h3 className="mt-10 text-2xl text-maroon-800">भुगतान विवरण</h3>
      <ul className="mt-3">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap justify-between gap-x-6 border-b border-line py-3">
            <span>{r.kind === "joining" ? "सदस्यता शुल्क" : "नवीनीकरण"} ({formatPeriod(r.period_months)})</span>
            <span>{formatDate(r.at)}</span><span className="font-semibold">{formatInr(r.amount_paise / 100)}</span><span>{statusText[r.status]}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
