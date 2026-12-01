"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/field";
import { FormStatus, SubmitButton } from "./form-parts";
import { postJson, useForm } from "./use-form";

export function LoginForm({ enabled }: { enabled: boolean }) {
  const { errors, state, setState, collect, showErrors, clearError } = useForm();
  const router = useRouter();
  const f = (name: string) => ({ form: "login", name, error: errors[name] });
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    const ready = collect(e);
    if (!ready) return;
    const reply = await postJson<{ next: string }>("/api/member/login", ready.values);
    if (reply.ok && reply.next) {
      router.push(reply.next);
      router.refresh();
      return;
    }
    setState({ kind: "error", message: reply.message ?? "" });
    if (reply.fields) showErrors(ready.form, reply.fields);
  }
  return (
    <form noValidate onSubmit={onSubmit} onChange={clearError} className="grid gap-5">
      <Input {...f("email")} label="ईमेल" required type="email" autoComplete="username" />
      <Input {...f("password")} label="पासवर्ड" required type="password" autoComplete="current-password" />
      <FormStatus state={state} />
      <SubmitButton state={state} disabled={!enabled}>लॉगिन करें</SubmitButton>
    </form>
  );
}

/** mode: "first" uses the applicant's cookie, "link" a one-time token in the address fragment, "change" the current password. */
export function PasswordForm({ mode }: { mode: "first" | "link" | "change" }) {
  const { errors, state, setState, collect, showErrors, clearError } = useForm();
  const router = useRouter();
  const f = (name: string) => ({ form: "password", name, error: errors[name] });
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    const ready = collect(e);
    if (!ready) return;
    if (ready.values.password !== ready.values.repeat) {
      setState({ kind: "error", message: "कृपया चिह्नित जानकारी सही करें।" });
      showErrors(ready.form, { repeat: "दोनों पासवर्ड एक जैसे नहीं हैं" });
      return;
    }
    const token = mode === "link" ? window.location.hash.slice(1) || "missing" : undefined;
    const reply = await postJson<{ next: string }>("/api/member/password", { ...ready.values, token });
    if (!reply.ok || !reply.next) {
      setState({ kind: "error", message: reply.message ?? "" });
      if (reply.fields) showErrors(ready.form, reply.fields);
      return;
    }
    setState({ kind: "success", message: reply.message ?? "" });
    ready.form.reset();
    if (mode !== "change") {
      router.push(reply.next);
      router.refresh();
    }
  }
  return (
    <form noValidate onSubmit={onSubmit} onChange={clearError} className="grid gap-5">
      {mode === "change" && <Input {...f("current")} label="वर्तमान पासवर्ड" required type="password" autoComplete="current-password" />}
      <Input {...f("password")} label="नया पासवर्ड" required type="password" minLength={10} autoComplete="new-password" hint="कम से कम 10 अक्षर" />
      <Input {...f("repeat")} label="नया पासवर्ड दोबारा" required type="password" autoComplete="new-password" />
      <FormStatus state={state} />
      <SubmitButton state={state}>पासवर्ड सहेजें</SubmitButton>
    </form>
  );
}

export function LogoutButton() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      className="flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 py-2 text-left whitespace-nowrap hover:bg-cream"
      onClick={async () => {
        const reply = await postJson("/api/member/logout", {});
        if (!reply.ok) return setFailed(true);
        router.push("/login");
        router.refresh();
      }}
    >
      <LogOut aria-hidden className="size-5" />{failed ? "पुनः प्रयास करें" : "Logout"}
    </button>
  );
}
