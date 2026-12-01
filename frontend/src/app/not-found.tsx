import Link from "next/link";
import { Trishul } from "@/components/decor/ornaments";
import { Button } from "@/components/ui/button";

export const metadata = { title: "पृष्ठ नहीं मिला" };

export default function NotFound() {
  return (
    <div className="shell flex min-h-[65svh] flex-col items-center justify-center py-16 text-center">
      <Trishul className="h-20 text-maroon-800" />
      <p className="mt-4 font-display text-6xl text-maroon-800">404</p>
      <h1 className="text-4xl text-maroon-800">यह पृष्ठ नहीं मिला</h1>
      <p className="mt-3 text-lg">संभव है कि पता बदल गया हो या लिंक सही न हो।</p>
      <Button asChild size="lg" className="mt-8"><Link href="/">मुख्य पृष्ठ पर जाएँ</Link></Button>
    </div>
  );
}
