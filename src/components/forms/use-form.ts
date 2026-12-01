"use client";

import { useState, type FormEvent } from "react";
import { normaliseMobile } from "@/lib/phone";

export type FormState = { kind: "idle" | "sending" } | { kind: "success" | "error"; message: string };
type Payload = Record<string, string>;
interface ApiReply { ok: boolean; message?: string; fields?: Record<string, string> }

const NETWORK_ERROR = "सर्वर से संपर्क नहीं हो सका। कृपया इंटरनेट जाँचकर पुनः प्रयास करें।";

/** Posts JSON; resolves only to an explicit server reply, never to an assumed success. */
export async function postJson<T extends object = object>(url: string, body: unknown): Promise<ApiReply & Partial<T>> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = (await res.json()) as ApiReply & Partial<T>;
    return { ...data, ok: res.ok && data.ok === true, message: data.message ?? NETWORK_ERROR };
  } catch {
    return { ok: false, message: NETWORK_ERROR } as ApiReply & Partial<T>;
  }
}

/** Multipart upload with progress; resolves only to an explicit server reply. */
export function postForm<T extends object>(url: string, body: FormData, onProgress: (percent: number) => void): Promise<ApiReply & Partial<T>> {
  return new Promise((resolve) => {
    const failed = () => resolve({ ok: false, message: NETWORK_ERROR } as ApiReply & Partial<T>);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.timeout = 180_000;
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onerror = failed;
    xhr.ontimeout = failed;
    xhr.onabort = failed;
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText) as ApiReply & Partial<T>;
        resolve({ ...data, ok: xhr.status === 201 && data.ok === true, message: data.message ?? NETWORK_ERROR });
      } catch {
        failed();
      }
    };
    xhr.send(body);
  });
}

function validate(form: HTMLFormElement): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const el of Array.from(form.elements)) {
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) || !el.name) continue;
    if (el instanceof HTMLInputElement && el.type === "checkbox") {
      if (el.required && !el.checked) errors[el.name] = "आगे बढ़ने के लिए सहमति आवश्यक है";
    } else if (el.required && !el.value.trim()) errors[el.name] = el.tagName === "SELECT" ? "कृपया एक विकल्प चुनें" : "यह जानकारी आवश्यक है";
    else if (el.validity.typeMismatch) errors[el.name] = "कृपया सही ईमेल पता लिखें";
    else if (el instanceof HTMLInputElement && el.name === "password" && el.minLength > 0 && el.value.length < el.minLength) errors[el.name] = `पासवर्ड कम से कम ${el.minLength} अक्षरों का रखें`;
    else if (el.name === "mobile" && el.value && !normaliseMobile(el.value)) errors[el.name] = "10 अंकों का सही मोबाइल नंबर लिखें";
  }
  return errors;
}

export function useForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<FormState>({ kind: "idle" });

  function showErrors(form: HTMLFormElement, found: Record<string, string>) {
    setErrors(found);
    const first = Array.from(form.elements).find((el) => found[(el as HTMLInputElement).name]);
    (first as HTMLElement | undefined)?.focus();
  }

  /** Attach to the form's onChange so an error goes away once its field is edited. */
  function clearError(e: FormEvent<HTMLFormElement>) {
    const { name } = e.target as HTMLInputElement;
    if (errors[name]) setErrors((all) => Object.fromEntries(Object.entries(all).filter(([k]) => k !== name)));
  }

  /** Validates and returns the values, or null after showing what needs fixing. */
  function collect(e: FormEvent<HTMLFormElement>): { form: HTMLFormElement; values: Payload } | null {
    e.preventDefault();
    if (state.kind === "sending") return null;
    const form = e.currentTarget;
    const found = validate(form);
    if (Object.keys(found).length) {
      setState({ kind: "error", message: "कृपया चिह्नित जानकारी सही करें।" });
      showErrors(form, found);
      return null;
    }
    setErrors({});
    setState({ kind: "sending" });
    return { form, values: Object.fromEntries(Array.from(new FormData(form), ([k, v]) => [k, String(v)])) };
  }

  const submitTo = (url: string) => async (e: FormEvent<HTMLFormElement>) => {
    const ready = collect(e);
    if (!ready) return;
    const reply = await postJson(url, ready.values);
    setState({ kind: reply.ok ? "success" : "error", message: reply.message ?? NETWORK_ERROR });
    if (reply.ok) ready.form.reset();
    else if (reply.fields) showErrors(ready.form, reply.fields);
  };

  return { errors, state, setState, collect, showErrors, clearError, submitTo };
}
