import type { ReactNode } from "react";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { PageHead } from "@/components/layout/page-shell";
import { requireMember } from "@/lib/server/member-auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "सदस्य पोर्टल", robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { member } = await requireMember({ allowExpired: true });
  return (
    <>
      <PageHead title={member.name} lead={`सदस्य संख्या ${member.member_no}`} />
      <div className="bg-white py-10 sm:py-14">
        <div className="shell grid gap-8 lg:grid-cols-[16rem_1fr] lg:gap-12 *:min-w-0">
          <DashboardNav active={member.active} />
          <div>{children}</div>
        </div>
      </div>
    </>
  );
}
