"use client";

import { Input, Textarea } from "@/components/ui/field";
import { FormStatus, Honeypot, PrivacyNote, SubmitButton } from "./form-parts";
import { useForm } from "./use-form";

export function ContactForm() {
  const { errors, state, clearError, submitTo } = useForm();
  const f = (name: string) => ({ form: "contact", name, error: errors[name] });
  return (
    <form noValidate onSubmit={submitTo("/api/contact")} onChange={clearError} className="grid gap-5 sm:grid-cols-2">
      <Honeypot />
      <Input {...f("name")} label="नाम" required autoComplete="name" maxLength={100} wrapClassName="sm:col-span-2" />
      <Input {...f("mobile")} label="मोबाइल नंबर" required type="tel" inputMode="tel" autoComplete="tel" />
      <Input {...f("email")} label="ईमेल" type="email" autoComplete="email" />
      <Textarea {...f("message")} label="संदेश" required rows={4} maxLength={1000} wrapClassName="sm:col-span-2" />
      <div className="space-y-4 sm:col-span-2">
        <FormStatus state={state} />
        <SubmitButton state={state}>संदेश भेजें</SubmitButton>
        <PrivacyNote />
      </div>
    </form>
  );
}
