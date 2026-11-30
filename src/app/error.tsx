"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="shell flex min-h-[65svh] flex-col items-center justify-center py-16 text-center">
      <h1 className="text-4xl text-maroon-800">पृष्ठ खोलने में समस्या हुई</h1>
      <p className="mt-3 text-lg">कृपया पुनः प्रयास करें।</p>
      <Button size="lg" className="mt-8" onClick={reset}>पुनः प्रयास करें</Button>
    </div>
  );
}
