import { PageHead } from "@/components/layout/page-shell";
import { Join } from "@/components/sections/join";

export const metadata = { title: "सदस्य बनें", alternates: { canonical: "/register" } };

export default function Page() {
  return (
    <>
      <PageHead title="सदस्य बनें" lead="यदि आप धर्म, सेवा एवं संस्कार के इस पावन अभियान में सहभागी बनना चाहते हैं तो सदस्य बनें।" />
      <Join />
    </>
  );
}
