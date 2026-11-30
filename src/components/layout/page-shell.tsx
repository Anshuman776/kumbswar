import type { ReactNode } from "react";
import { Lotus } from "@/components/decor/ornaments";

export function PageShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="shell max-w-3xl py-14 sm:py-20">
      <Lotus className="mb-3 w-12 text-saffron-deep" />
      <h1 className="text-4xl text-maroon-800 sm:text-5xl">{title}</h1>
      <div className="mt-8 space-y-4 text-lg [&_a]:underline [&_a]:underline-offset-4 [&_h2]:pt-5 [&_h2]:text-2xl [&_h2]:text-maroon-800">{children}</div>
    </div>
  );
}
