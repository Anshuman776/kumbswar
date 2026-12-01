import { getPool } from "@/lib/server/db";
import { currentMember } from "@/lib/server/member-auth";
import { decrypt } from "@/lib/server/vault";

/** A member's own photograph. There is deliberately no web route for identity documents. */
export async function GET() {
  const pool = getPool();
  try {
    const member = pool && (await currentMember(pool));
    if (!pool || !member) return new Response(null, { status: 401 });
    const { rows } = await pool.query<{ mime: string; encrypted: Buffer }>("SELECT mime, encrypted FROM member_photos WHERE application_id = $1", [member.application_id]);
    if (!rows[0]) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(decrypt(rows[0].encrypted, "photo", member.application_id)), { headers: { "Content-Type": rows[0].mime, "Cache-Control": "private, no-store" } });
  } catch (e) {
    console.error("[photo] failed", e instanceof Error ? e.message : e);
    return new Response(null, { status: 500 });
  }
}
