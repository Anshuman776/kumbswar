import type { ReactNode } from "react";
import { Lotus, Mandala } from "@/components/decor/ornaments";

export function PageHead({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="relative overflow-hidden bg-bhagwa">
      <div className="toran" />
      <Mandala className="absolute -top-40 -right-32 size-[30rem] text-ivory/45" />
      <div className="shell relative pt-8 pb-12 sm:pb-16">
        <Lotus className="mb-3 w-12 text-maroon-800" />
        <h1 className="text-4xl text-maroon-800 sm:text-5xl">{title}</h1>
        {lead && <p className="mt-3 max-w-2xl text-lg text-ink-soft">{lead}</p>}
      </div>
    </div>
  );
}

export function PageShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <PageHead title={title} />
      <div className="bg-white">
        <div className="shell space-y-4 py-12 text-lg sm:py-16 *:max-w-3xl [&_a]:underline [&_a]:underline-offset-4 [&_h2]:pt-5 [&_h2]:text-2xl [&_h2]:text-maroon-800">{children}</div>
      </div>
    </>
  );
}
