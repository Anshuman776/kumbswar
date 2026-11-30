"use client";

import { Input, Select, Textarea } from "@/components/ui/field";
import { activities } from "@/content/site";
import { FormStatus, Honeypot, PrivacyNote, SubmitButton } from "./form-parts";
import { useForm } from "./use-form";

export function MembershipForm() {
  const { errors, state, submitTo } = useForm();
  const f = (name: string) => ({ form: "join", name, error: errors[name] });
  return (
    <form noValidate onSubmit={submitTo("/api/membership")} className="grid gap-5 sm:grid-cols-2">
      <Honeypot />
      <Input {...f("name")} label="नाम" required autoComplete="name" maxLength={100} />
      <Input {...f("mobile")} label="मोबाइल नंबर" required type="tel" inputMode="tel" autoComplete="tel" />
      <Input {...f("email")} label="ईमेल" required type="email" autoComplete="email" />
      <Select {...f("sevaArea")} label="सेवा क्षेत्र" required defaultValue="">
        <option value="" disabled>सेवा क्षेत्र चुनें</option>
        {activities.map((a) => <option key={a.title}>{a.title}</option>)}
      </Select>
      <Textarea {...f("address")} label="पूरा पता" required autoComplete="street-address" maxLength={500} wrapClassName="sm:col-span-2" />
      <Textarea {...f("message")} label="संदेश" maxLength={1000} wrapClassName="sm:col-span-2" />
      <div className="space-y-4 sm:col-span-2">
        <FormStatus state={state} />
        <SubmitButton state={state}>सदस्य बनें</SubmitButton>
        <PrivacyNote />
      </div>
    </form>
  );
}
