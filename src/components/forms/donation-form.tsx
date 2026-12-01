"use client";

import { HandHeart, Info } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Input, Textarea } from "@/components/ui/field";
import { donationCategories, site } from "@/content/site";
import { DONATION_MAX, DONATION_MIN, DONATION_PRESETS, formatInr } from "@/lib/donation";
import { normaliseMobile } from "@/lib/phone";
import { FormStatus, Honeypot, PrivacyNote, SubmitButton } from "./form-parts";
import { openCheckout } from "./razorpay-checkout";
import { postJson, useForm } from "./use-form";

interface Order { donationId: string; orderId: string; keyId: string; amountPaise: number }
interface Status { status: string; receiptNo: string | null }

async function waitForConfirmation(id: string): Promise<Status | null> {
  for (let i = 0; i < 15; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    try {
      const res = await fetch(`/api/donations/${id}/status`, { cache: "no-store" });
      const data = (await res.json()) as Status;
      if (res.ok && data.status === "paid") return data;
    } catch {
      // Transient network failure: keep polling.
    }
  }
  return null;
}

const pill =
  "flex min-h-12 cursor-pointer items-center justify-center rounded-md border border-[#a3405a] bg-white px-3 text-center font-medium transition-colors peer-checked:border-maroon-800 peer-checked:bg-maroon-800 peer-checked:text-ivory peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-saffron";

export function DonationForm({ enabled }: { enabled: boolean }) {
  const { errors, state, setState, collect, showErrors, clearError } = useForm();
  const [amount, setAmount] = useState("501");
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const f = (name: string) => ({ form: "donate", name, error: errors[name] });
  const preset = DONATION_PRESETS.some((p) => String(p) === amount);
  const numeric = Number(amount);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    const ready = collect(e);
    if (!ready) return;
    const { form, values } = ready;
    if (!Number.isInteger(numeric) || numeric < DONATION_MIN || numeric > DONATION_MAX) {
      showErrors(form, { amount: `${formatInr(DONATION_MIN)} से ${formatInr(DONATION_MAX)} के बीच पूर्ण राशि लिखें` });
      setState({ kind: "error", message: "कृपया सही राशि लिखें।" });
      return;
    }
    const order = await postJson<Order>("/api/donations/order", { ...values, amount: numeric });
    if (!order.ok || !order.orderId || !order.keyId || !order.donationId || !order.amountPaise) {
      setState({ kind: "error", message: order.message ?? "भुगतान प्रारंभ नहीं हो सका।" });
      if (order.fields) showErrors(form, order.fields);
      return;
    }
    let outcome: "submitted" | "dismissed";
    try {
      outcome = await openCheckout({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amountPaise,
        name: site.nameEn,
        description: donationCategories.find((c) => c.id === values.category)?.label ?? "सहयोग",
        prefill: { name: values.name ?? "", email: values.email ?? "", contact: normaliseMobile(values.mobile ?? "") ?? "" },
      });
    } catch {
      setState({ kind: "error", message: "भुगतान पृष्ठ नहीं खुल सका। कोई राशि नहीं ली गई है। कृपया पुनः प्रयास करें।" });
      return;
    }
    if (outcome === "dismissed") {
      setState({ kind: "error", message: "भुगतान पूरा नहीं हुआ। आप चाहें तो पुनः प्रयास कर सकते हैं।" });
      return;
    }
    setPending(true);
    const confirmed = await waitForConfirmation(order.donationId);
    setPending(false);
    if (confirmed) {
      formRef.current?.reset();
      setState({ kind: "success", message: `आपका सहयोग प्राप्त हुआ। हार्दिक धन्यवाद! रसीद संख्या: ${confirmed.receiptNo}` });
    } else {
      setState({
        kind: "error",
        message: `भुगतान की पुष्टि अभी प्राप्त नहीं हुई है। कृपया दोबारा भुगतान न करें। संदर्भ संख्या ${order.orderId} के साथ हमसे संपर्क करें।`,
      });
    }
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} onChange={clearError} className="space-y-6">
      <Honeypot />
      {!enabled && (
        <p className="flex gap-3 rounded-md border border-maroon-800 bg-cream px-4 py-3">
          <Info aria-hidden className="mt-1 size-5 shrink-0 text-maroon-800" />
          ऑनलाइन सहयोग सुविधा शीघ्र प्रारंभ होगी। तब तक सहयोग हेतु कृपया हमसे संपर्क करें।
        </p>
      )}
      <fieldset>
        <legend className="mb-2 font-medium">सहयोग का क्षेत्र चुनें</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {donationCategories.map((c, i) => (
            <label key={c.id}>
              <input type="radio" name="category" value={c.id} defaultChecked={i === 0} className="peer sr-only" />
              <span className={pill}>{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-medium">सहयोग राशि</legend>
        <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {DONATION_PRESETS.map((p) => (
            <label key={p}>
              <input type="radio" name="preset" value={p} checked={amount === String(p)} onChange={() => setAmount(String(p))} className="peer sr-only" />
              <span className={pill}>{formatInr(p)}</span>
            </label>
          ))}
        </div>
        <Input {...f("amount")} label="अन्य राशि (₹)" required inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 7))} hint={preset ? "ऊपर से चुनें या अपनी इच्छित राशि लिखें" : undefined} />
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <Input {...f("name")} label="दानदाता का नाम" required autoComplete="name" maxLength={100} wrapClassName="sm:col-span-2" />
        <Input {...f("mobile")} label="मोबाइल नंबर" required type="tel" inputMode="tel" autoComplete="tel" />
        <Input {...f("email")} label="ईमेल" required type="email" autoComplete="email" />
        <Textarea {...f("message")} label="संदेश" rows={2} maxLength={1000} wrapClassName="sm:col-span-2" />
      </div>
      <FormStatus state={state} />
      {pending && <p role="status" className="font-medium text-maroon-800">भुगतान की पुष्टि की जा रही है। कृपया यह पृष्ठ बंद न करें।</p>}
      <SubmitButton state={state} disabled={!enabled}>
        <HandHeart aria-hidden /> {numeric > 0 ? `${formatInr(numeric)} सहयोग करें` : "सहयोग करें"}
      </SubmitButton>
      <PrivacyNote />
    </form>
  );
}
