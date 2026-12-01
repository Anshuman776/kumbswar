"use client";

import { Input, Textarea } from "@/components/ui/field";
import { FormStatus, Honeypot, PrivacyNote, SubmitButton } from "./form-parts";
import { useForm } from "./use-form";

// Photograph, identity document and fee follow in Milestones 2 and 3, once private storage and payments exist.
export function MembershipForm() {
  const { errors, state, submitTo } = useForm();
  const f = (name: string) => ({ form: "join", name, error: errors[name] });
  return (
    <form noValidate onSubmit={submitTo("/api/membership")} className="grid gap-5">
      <Honeypot />
      <Input {...f("name")} label="पूरा नाम" required autoComplete="name" maxLength={100} />
      <Input {...f("mobile")} label="मोबाइल नंबर" required type="tel" inputMode="tel" autoComplete="tel" />
      <Textarea {...f("address")} label="पूरा पता" required autoComplete="street-address" maxLength={500} />
      <Input {...f("email")} label="ईमेल" required type="email" autoComplete="email" />
      <p>अभी कोई शुल्क या दस्तावेज़ नहीं लिया जा रहा है। फोटो, पहचान सत्यापन और सदस्यता शुल्क की प्रक्रिया बाद में पूरी कराई जाएगी।</p>
      <div className="space-y-4">
        <FormStatus state={state} />
        <SubmitButton state={state}>आवेदन भेजें</SubmitButton>
        <PrivacyNote />
      </div>
    </form>
  );
}
