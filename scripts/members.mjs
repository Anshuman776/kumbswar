// Membership desk tool until the admin portal exists. Run only on a trusted computer.
//   npm run members -- fee 1100            set the current fee in rupees
//   npm run members -- list
//   npm run members -- view ID DIRECTORY   decrypt this applicant's files into DIRECTORY
//   npm run members -- approve ID | reject ID   decide, and delete the Aadhaar document
//   npm run members -- purge               delete Aadhaar documents past their limit
import { createDecipheriv, hkdfSync } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { userInfo } from "node:os";
import { join } from "node:path";
import pg from "pg";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const [cmd, arg, dir] = process.argv.slice(2);
const die = (m) => { throw new Error(m); };

function decrypt(blob, kind, id) {
  const hex = process.env.DOCUMENT_ENCRYPTION_KEY?.trim() ?? "";
  if (!/^[0-9a-f]{64}$/i.test(hex)) die("DOCUMENT_ENCRYPTION_KEY must be the same 64 characters the website uses.");
  const key = Buffer.from(hkdfSync("sha256", Buffer.from(hex, "hex"), "", kind, 32));
  const d = createDecipheriv("aes-256-gcm", key, blob.subarray(0, 12)).setAAD(Buffer.from(id)).setAuthTag(blob.subarray(12, 28));
  return Buffer.concat([d.update(blob.subarray(28)), d.final()]);
}

const db = new pg.Client({ connectionString: process.env.DATABASE_URL ?? "", ssl: process.env.DATABASE_SSL === "require" ? { rejectUnauthorized: true } : false });
try {
  if (!process.env.DATABASE_URL) die("DATABASE_URL is not set.");
  await db.connect();
  await db.query("BEGIN");
  const log = (action, id) => db.query("INSERT INTO audit_logs (actor, action, entity_id) VALUES ($1, $2, $3)", [`cli:${userInfo().username}`, action, id ?? null]);
  const find = async () => {
    if (!/^[0-9a-f-]{8,36}$/i.test(arg ?? "")) die("Give the application number (at least 8 characters).");
    const { rows } = await db.query("SELECT id, status FROM membership_applications WHERE id::text LIKE $1 || '%' FOR UPDATE", [arg.toLowerCase()]);
    return rows.length === 1 ? rows[0] : die(rows.length ? "Number is ambiguous; use the full id." : "No such application.");
  };
  if (cmd === "fee") {
    if (!/^[1-9]\d{0,5}$/.test(arg ?? "")) die("Give the fee in whole rupees, for example: fee 1100");
    await db.query("UPDATE membership_fees SET current = false WHERE current");
    await db.query("INSERT INTO membership_fees (amount_paise) VALUES ($1)", [Number(arg) * 100]);
    await log(`fee set ${arg}`);
    console.log(`Membership fee is now Rs ${arg}. Applicants who already opened a payment keep their earlier fee.`);
  } else if (cmd === "list") {
    const { rows } = await db.query("SELECT a.id, a.name, a.status, p.status AS payment, p.amount_paise / 100 AS rupees, a.created_at FROM membership_applications a LEFT JOIN membership_payments p ON p.application_id = a.id ORDER BY a.created_at DESC LIMIT 200");
    console.table(rows);
  } else if (cmd === "view") {
    const { id } = await find();
    if (!dir) die("Give a directory for the decrypted files.");
    mkdirSync(dir, { recursive: true });
    for (const [table, kind] of [["member_photos", "photo"], ["identity_documents", "identity"]]) {
      const { rows } = await db.query(`SELECT mime, encrypted FROM ${table} WHERE application_id = $1`, [id]);
      if (!rows[0]) { console.log(kind, "is not stored (deleted or never given)"); continue; }
      const file = join(dir, `${id}-${kind}.${rows[0].mime === "application/pdf" ? "pdf" : "jpg"}`);
      writeFileSync(file, decrypt(rows[0].encrypted, kind, id), { mode: 0o600 });
      console.log("wrote", file);
    }
    await log("documents viewed", id);
    console.log("Delete these files after checking them.");
  } else if (cmd === "approve" || cmd === "reject") {
    const { id, status } = await find();
    if (cmd === "approve") {
      const { rows } = await db.query("SELECT status FROM membership_payments WHERE application_id = $1", [id]);
      if (status !== "under_review" || rows[0]?.status !== "successful") die("Only an application with a verified payment, under review, can be approved.");
    } else if (!["submitted", "payment_pending", "under_review"].includes(status)) die(`Application is already ${status}.`);
    await db.query("UPDATE membership_applications SET status = $1 WHERE id = $2", [cmd === "approve" ? "approved" : "rejected", id]);
    await db.query("DELETE FROM identity_documents WHERE application_id = $1", [id]);
    await log(`application ${cmd}`, id);
    console.log("Done. The Aadhaar document was deleted.");
  } else if (cmd === "purge") {
    const { rowCount } = await db.query("DELETE FROM identity_documents WHERE delete_after < now()");
    await log(`purged ${rowCount}`);
    console.log(rowCount, "documents deleted.");
  } else die("Commands: fee, list, view, approve, reject, purge");
  await db.query("COMMIT");
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await db.end().catch(() => {});
}
