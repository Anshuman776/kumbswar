import { MembershipForm, type JoinFee } from "@/components/forms/membership-form";

export function Join({ fee, enabled }: { fee: JoinFee | null; enabled: boolean }) {
  return (
    <section id="join" className="bg-white py-12 sm:py-16">
      <div className="shell">
        <div className="max-w-3xl min-w-0 rounded-lg border-t-4 border-maroon-800 bg-cream p-5 sm:p-9"><MembershipForm fee={fee} enabled={enabled} /></div>
      </div>
    </section>
  );
}
