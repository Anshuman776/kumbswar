import { PageHead } from "@/components/layout/page-shell";
import { Join } from "@/components/sections/join";
import { registrationEnabled } from "@/lib/server/config";
import { getPool } from "@/lib/server/db";
import { currentFee, type Fee } from "@/lib/server/membership";

export const dynamic = "force-dynamic";
export const metadata = { title: "सदस्य बनें", alternates: { canonical: "/register" } };

async function loadFee(): Promise<Fee | null | undefined> {
  const pool = getPool();
  if (!pool) return null;
  try {
    // Enforces the retention promise even when nobody is registering.
    await pool.query("DELETE FROM identity_documents WHERE delete_after < now()");
    return await currentFee(pool);
  } catch (e) {
    console.error("[register] fee lookup failed", e instanceof Error ? e.message : e);
    return undefined;
  }
}

export default async function RegisterPage() {
  const fee = await loadFee();
  return (
    <>
      <PageHead title="सदस्य बनें" lead="यदि आप धर्म, सेवा एवं संस्कार के इस पावन अभियान में सहभागी बनना चाहते हैं तो सदस्य बनें।" />
      <Join fee={fee ?? null} enabled={registrationEnabled() && fee !== undefined} />
    </>
  );
}
