import { MembershipForm } from "@/components/forms/membership-form";

export function Join() {
  return (
    <section id="join" className="bg-white py-12 sm:py-16">
      <div className="shell">
        <div className="max-w-3xl min-w-0 rounded-lg border-t-4 border-maroon-800 bg-cream p-5 sm:p-9"><MembershipForm /></div>
      </div>
    </section>
  );
}
