import "server-only";
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import sharp from "sharp";
import { documentKey } from "./config";

export type FileKind = "photo" | "identity";
export interface StoredFile { mime: string; data: Buffer }

/** AES-256-GCM as iv | tag | ciphertext. Each kind has its own key; the application id is authenticated. scripts/members.mjs decrypts. */
export function encrypt(data: Buffer, kind: FileKind, applicationId: string): Buffer {
  const master = documentKey();
  if (!master) throw new Error("DOCUMENT_ENCRYPTION_KEY is not configured");
  const key = Buffer.from(hkdfSync("sha256", master, "", kind, 32));
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv).setAAD(Buffer.from(applicationId));
  const body = Buffer.concat([cipher.update(data), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]);
}

export function decrypt(blob: Buffer, kind: FileKind, applicationId: string): Buffer {
  const master = documentKey();
  if (!master) throw new Error("DOCUMENT_ENCRYPTION_KEY is not configured");
  const key = Buffer.from(hkdfSync("sha256", master, "", kind, 32));
  const d = createDecipheriv("aes-256-gcm", key, blob.subarray(0, 12)).setAAD(Buffer.from(applicationId)).setAuthTag(blob.subarray(12, 28));
  return Buffer.concat([d.update(blob.subarray(28)), d.final()]);
}

/** Checks real content, not the filename. Images are re-encoded, which strips GPS and other metadata. */
export async function inspect(file: Buffer, kind: FileKind): Promise<StoredFile | null> {
  if (kind === "identity" && file.subarray(0, 5).toString("latin1") === "%PDF-") {
    return file.subarray(-1024).includes("%%EOF") ? { mime: "application/pdf", data: file } : null;
  }
  try {
    const image = sharp(file, { limitInputPixels: 50_000_000 });
    const { format } = await image.metadata();
    if (format !== "jpeg" && !(format === "png" && kind === "photo")) return null;
    const size = kind === "photo" ? 1000 : 2200;
    const data = await image.rotate().resize(size, size, { fit: "inside", withoutEnlargement: true }).flatten({ background: "#fff" }).jpeg({ quality: 85 }).toBuffer();
    return { mime: "image/jpeg", data };
  } catch {
    return null;
  }
}
