"use client";

import { FileText, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { uploadError, uploads, type UploadKind } from "@/lib/upload";

interface Props { kind: UploadKind; label: string; hint: string; error?: string }

export function FileField({ kind, label, hint, error: serverError }: Props) {
  const [picked, setPicked] = useState<{ file: File; url: string } | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  useEffect(() => () => { if (picked) URL.revokeObjectURL(picked.url); }, [picked]);
  const error = localError ?? serverError;
  const id = `join-${kind}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">{label} <span aria-hidden className="text-danger">*</span></label>
      <div className="flex flex-wrap items-center gap-4 rounded-md border border-dashed border-maroon-800 bg-white p-4">
        {picked?.file.type.startsWith("image/") ? (
          // eslint-disable-next-line @next/next/no-img-element -- local preview of a file that has not been uploaded
          <img src={picked.url} alt="चुनी गई फ़ाइल का पूर्वावलोकन" className={kind === "photo" ? "h-32 w-26 rounded object-cover" : "h-28 max-w-44 rounded object-contain"} />
        ) : picked ? (
          <a href={picked.url} target="_blank" rel="noopener" className="flex items-center gap-2 underline underline-offset-4"><FileText aria-hidden className="size-9 text-maroon-800" />PDF खोलकर देखें</a>
        ) : (
          <Upload aria-hidden className="size-9 text-maroon-800" />
        )}
        <div className="min-w-0 flex-1 basis-52">
          <input
            id={id}
            name={kind}
            type="file"
            required
            accept={uploads[kind].accept}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${id}-note`}
            onChange={(e) => {
              const file = e.target.files?.[0];
              const problem = file ? uploadError(kind, file) : null;
              setLocalError(problem);
              if (problem) e.target.value = "";
              setPicked(file && !problem ? { file, url: URL.createObjectURL(file) } : null);
            }}
            className="w-full cursor-pointer text-sm file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-md file:border-0 file:bg-maroon-800 file:px-4 file:font-semibold file:text-ivory"
          />
          <p id={`${id}-note`} className={error ? "mt-2 text-sm font-medium text-danger" : "mt-2 text-sm text-ink-soft"}>{error ?? hint}</p>
        </div>
      </div>
    </div>
  );
}
