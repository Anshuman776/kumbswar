import { DonationForm } from "@/components/forms/donation-form";
import { Mandala } from "@/components/decor/ornaments";
import { donationsEnabled } from "@/lib/server/config";

export function Donate() {
  return (
    <section id="donate" className="relative overflow-hidden bg-bhagwa-light">
      <Mandala className="absolute top-40 -left-40 size-[44rem] text-ivory/45" />
      <div className="shell relative py-12 sm:py-16">
        <div className="max-w-3xl rounded-lg border-t-4 border-maroon-800 bg-ivory p-5 sm:p-9">
          <DonationForm enabled={donationsEnabled()} />
        </div>
      </div>
    </section>
  );
}
