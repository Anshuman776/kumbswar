import { PageHead } from "@/components/layout/page-shell";
import { Donate } from "@/components/sections/donate";

export const dynamic = "force-dynamic";
export const metadata = { title: "सहयोग करें", alternates: { canonical: "/donate" } };

export default function Page() {
  return (
    <>
      <PageHead title="सहयोग करें" lead="आपका छोटा सा सहयोग भी धर्म, शिक्षा, संस्कार एवं जनसेवा के कार्यों को गति प्रदान करेगा।" />
      <Donate />
    </>
  );
}
