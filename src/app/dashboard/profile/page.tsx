import Link from "next/link";
import { requireMember } from "@/lib/server/member-auth";

export default async function ProfilePage() {
  const { member } = await requireMember();
  const rows = [["पूरा नाम", member.name], ["सदस्य संख्या", member.member_no], ["मोबाइल नंबर", member.mobile], ["ईमेल", member.email], ["पूरा पता", member.address]] as const;
  return (
    <>
      <h2 className="text-3xl text-maroon-800">मेरी जानकारी</h2>
      <dl className="mt-5 text-lg">
        {rows.map(([k, v]) => <div key={k} className="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[12rem_1fr]"><dt className="text-ink-soft">{k}</dt><dd className="font-medium [overflow-wrap:anywhere]">{v}</dd></div>)}
      </dl>
      <p className="mt-5">जानकारी बदलने के लिए <Link href="/contact" className="underline underline-offset-4">हमसे संपर्क करें</Link>।</p>
    </>
  );
}
