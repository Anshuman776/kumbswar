"use client";

import { Info } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Input, Textarea } from "@/components/ui/field";
import { formatPeriod } from "@/lib/dates";
import { formatInr } from "@/lib/donation";
import { FileField } from "./file-field";
import { FormStatus, Honeypot, SubmitButton } from "./form-parts";
import { postForm, useForm } from "./use-form";

export interface JoinFee { amount_paise: number; period_months: number | null }

export function MembershipForm({ fee, enabled }: { fee: JoinFee | null; enabled: boolean }) {
  const { errors, state, setState, collect, showErrors, clearError } = useForm();
  const [progress, setProgress] = useState<number | null>(null);
  const router = useRouter();
  const f = (name: string) => ({ form: "join", name, error: errors[name] });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    const ready = collect(e);
    if (!ready) return;
    const reply = await postForm<{ next: string }>("/api/membership", new FormData(ready.form), setProgress);
    setProgress(null);
    if (reply.ok && reply.next) {
      setState({ kind: "success", message: "आवेदन सुरक्षित रूप से प्राप्त हो गया है। भुगतान पृष्ठ खुल रहा है।" });
      router.push(reply.next);
      return;
    }
    setState({ kind: "error", message: reply.message ?? "" });
    if (reply.fields) showErrors(ready.form, reply.fields);
  }

  return (
    <form noValidate onSubmit={onSubmit} onChange={clearError} className="grid gap-5 *:min-w-0">
      <Honeypot />
      {!enabled && (
        <p className="flex gap-3 rounded-md border border-maroon-800 bg-white px-4 py-3">
          <Info aria-hidden className="mt-1 size-5 shrink-0 text-maroon-800" />
          ऑनलाइन पंजीकरण शीघ्र प्रारंभ होगा। तब तक सदस्यता हेतु कृपया हमसे संपर्क करें।
        </p>
      )}
      <Input {...f("name")} label="पूरा नाम" required autoComplete="name" maxLength={100} />
      <Input {...f("mobile")} label="मोबाइल नंबर" required type="tel" inputMode="tel" autoComplete="tel" />
      <Textarea {...f("address")} label="पूरा पता" required autoComplete="street-address" maxLength={500} />
      <Input {...f("email")} label="ईमेल" required type="email" autoComplete="email" />
      <FileField kind="photo" label="व्यक्तिगत फोटो" hint="JPG, JPEG या PNG, अधिकतम 2 MB" error={errors.photo} />
      <FileField kind="identity" label="आधार कार्ड की फोटो / दस्तावेज़" hint="PDF, JPG या JPEG, अधिकतम 3 MB। कृपया Masked Aadhaar दें, जिसमें पहले 8 अंक छिपे हों।" error={errors.identity} />
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 border-y-2 border-maroon-800 py-4">
        <span className="font-medium">सदस्यता शुल्क</span>
        <strong className="font-display text-3xl font-normal text-maroon-800">{fee ? <>{formatInr(fee.amount_paise / 100)} <span className="font-sans text-base text-ink">({formatPeriod(fee.period_months)})</span></> : "अभी निर्धारित नहीं"}</strong>
      </div>
      <div>
        <label className="flex cursor-pointer gap-3">
          <input type="checkbox" name="consent" value="yes" required aria-invalid={errors.consent ? true : undefined} className="mt-1.5 size-5 shrink-0 accent-maroon-800" />
          <span>मैं सदस्यता सत्यापन के लिए अपनी फोटो और आधार दस्तावेज़ स्वेच्छा से दे रहा/रही हूँ। दस्तावेज़ एन्क्रिप्ट करके रखा जाएगा और निर्णय के बाद, या अधिकतम 90 दिन में, हटा दिया जाएगा। <Link href="/privacy-policy" className="underline underline-offset-4">गोपनीयता नीति</Link></span>
        </label>
        {errors.consent && <p className="mt-1 text-sm font-medium text-danger">{errors.consent}</p>}
      </div>
      {progress !== null && (
        <div>
          <progress value={progress} max={100} aria-label="अपलोड प्रगति" className="h-3 w-full accent-maroon-800" />
          <p className="text-sm">{progress < 100 ? `अपलोड हो रहा है: ${progress}%` : "अपलोड पूरा हुआ। जानकारी जाँची जा रही है।"}</p>
        </div>
      )}
      <FormStatus state={state} />
      <SubmitButton state={state} disabled={!enabled || state.kind === "success"}>आवेदन भेजें और भुगतान पर जाएँ</SubmitButton>
    </form>
  );
}
