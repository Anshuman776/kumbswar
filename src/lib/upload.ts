export const CONSENT_VERSION = "2026-12-01";
const MB = 1024 * 1024;

export const uploads = {
  photo: { accept: ".jpg,.jpeg,.png", types: ["image/jpeg", "image/png"], max: 2 * MB, typeError: "केवल JPG, JPEG या PNG फोटो चुनें", sizeError: "फोटो 2 MB से छोटी रखें" },
  identity: { accept: ".pdf,.jpg,.jpeg", types: ["application/pdf", "image/jpeg"], max: 3 * MB, typeError: "केवल PDF, JPG या JPEG फ़ाइल चुनें", sizeError: "फ़ाइल 3 MB से छोटी रखें" },
} as const;

export type UploadKind = keyof typeof uploads;

export function uploadError(kind: UploadKind, file: File): string | null {
  const rule = uploads[kind];
  if (!file.size) return "फ़ाइल चुनना आवश्यक है";
  if (!(rule.types as readonly string[]).includes(file.type)) return rule.typeError;
  return file.size > rule.max ? rule.sizeError : null;
}
