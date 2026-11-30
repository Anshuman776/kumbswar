import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-md border border-[#b99b6b] bg-white px-4 py-2.5 text-base text-ink placeholder:text-ink-soft/70 aria-invalid:border-danger";

interface Base { name: string; label: string; error?: string; hint?: string }

function Wrap({ name, label, error, hint, required, className, children }: Base & { required?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1 block font-medium">
        {label} {required ? <span className="text-danger" aria-hidden>*</span> : <span className="text-sm font-normal text-ink-soft">(वैकल्पिक)</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-sm text-ink-soft">{hint}</p>}
      {error && <p id={`${name}-error`} className="mt-1 text-sm font-medium text-danger">{error}</p>}
    </div>
  );
}

// Ids are prefixed by the form so several forms can share a page.
type Shared = Base & { form: string; wrapClassName?: string };
const aria = (id: string, error?: string) => ({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined });

export function Input({ form, name, label, error, hint, wrapClassName, className, ...props }: Shared & ComponentProps<"input">) {
  const id = `${form}-${name}`;
  return (
    <Wrap name={id} {...{ label, error, hint, required: props.required, className: wrapClassName }}>
      <input name={name} className={cn(control, "min-h-12", className)} {...aria(id, error)} {...props} />
    </Wrap>
  );
}

export function Textarea({ form, name, label, error, hint, wrapClassName, className, ...props }: Shared & ComponentProps<"textarea">) {
  const id = `${form}-${name}`;
  return (
    <Wrap name={id} {...{ label, error, hint, required: props.required, className: wrapClassName }}>
      <textarea name={name} rows={3} className={cn(control, className)} {...aria(id, error)} {...props} />
    </Wrap>
  );
}

export function Select({ form, name, label, error, hint, wrapClassName, className, ...props }: Shared & ComponentProps<"select">) {
  const id = `${form}-${name}`;
  return (
    <Wrap name={id} {...{ label, error, hint, required: props.required, className: wrapClassName }}>
      <select name={name} className={cn(control, "min-h-12", className)} {...aria(id, error)} {...props} />
    </Wrap>
  );
}
