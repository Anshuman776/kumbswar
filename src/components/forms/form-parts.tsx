import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { FormState } from "./use-form";

/** Hidden from people; bots that fill it are refused by the server. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px]">
      <input name="company" tabIndex={-1} autoComplete="off" aria-label="खाली छोड़ें" />
    </div>
  );
}

export function FormStatus({ state }: { state: FormState }) {
  return (
    <div aria-live="polite">
      {(state.kind === "success" || state.kind === "error") && (
        <p className={`flex gap-3 rounded-md border px-4 py-3 ${state.kind === "success" ? "border-[#4d7a3a] bg-[#eef5e6] text-[#2b4d1c]" : "border-danger/50 bg-[#fdeeea] text-danger"}`}>
          {state.kind === "success" ? <CircleCheck aria-hidden className="mt-1 size-5 shrink-0" /> : <CircleAlert aria-hidden className="mt-1 size-5 shrink-0" />}
          {state.message}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({ state, disabled, children }: { state: FormState; disabled?: boolean; children: ReactNode }) {
  const sending = state.kind === "sending";
  return (
    <Button type="submit" size="lg" disabled={disabled || sending} className="w-full whitespace-normal sm:w-auto">
      {sending ? <><LoaderCircle aria-hidden className="animate-spin" /> कृपया प्रतीक्षा करें</> : children}
    </Button>
  );
}

export function PrivacyNote() {
  return (
    <p className="text-sm text-ink-soft">
      आपकी जानकारी केवल इसी उद्देश्य से उपयोग होगी। <Link href="/privacy-policy" className="underline underline-offset-4">गोपनीयता नीति</Link>
    </p>
  );
}
