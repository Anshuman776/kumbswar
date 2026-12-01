import { PageHead } from "@/components/layout/page-shell";
import { Contact } from "@/components/sections/contact";

export const dynamic = "force-dynamic";
export const metadata = { title: "संपर्क करें", alternates: { canonical: "/contact" } };

export default function Page() {
  return (
    <>
      <PageHead title="संपर्क करें" />
      <Contact />
    </>
  );
}
