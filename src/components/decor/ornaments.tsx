import { cn } from "@/lib/utils";

/** Shared clip path for the ogee temple arch; rendered once in the root layout. */
export function ArchDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <clipPath id="temple-arch" clipPathUnits="objectBoundingBox">
        <path d="M0 1V.34C0 .2.16.17.28.12.4.07.46.05.5 0 .54.05.6.07.72.12.84.17 1 .2 1 .34V1Z" />
      </clipPath>
    </svg>
  );
}

const ring = (n: number) => Array.from({ length: n }, (_, i) => (360 / n) * i);

export function Mandala({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="-200 -200 400 400" fill="none" stroke="currentColor" className={cn("pointer-events-none", className)}>
      <circle r="197" />
      <circle r="190" strokeDasharray="1 7" strokeWidth="3" strokeLinecap="round" />
      {ring(32).map((a) => <path key={a} transform={`rotate(${a})`} d="M-14-146C-16-166-5-174 0-184 5-174 16-166 14-146" />)}
      <circle r="146" /><circle r="140" />
      {ring(16).map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0-74C-30-96-22-120 0-139 22-120 30-96 0-74Z" />
          <path d="M0-86C-14-100-12-112 0-124 12-112 14-100 0-86Z" />
        </g>
      ))}
      <circle r="74" /><circle r="69" strokeDasharray="1 5" strokeWidth="2.5" strokeLinecap="round" />
      {ring(8).map((a) => <path key={a} transform={`rotate(${a})`} d="M0-22C-26-38-18-54 0-64 18-54 26-38 0-22Z" />)}
      <circle r="22" /><circle r="5" fill="currentColor" />
    </svg>
  );
}

export function Trishul({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M16 46V16M16 2c-4 6-4 10 0 14 4-4 4-8 0-14ZM5 6c-4 9-1 19 11 20C28 25 31 15 27 6M5 6l-3 5M5 6l4 4M27 6l3 5M27 6l-4 4M11 32h10M16 32c-3 0-4 4-7 3M16 32c3 0 4 4 7 3" />
    </svg>
  );
}

export function Lotus({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 36" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" className={className}>
      <path d="M32 33C22 24 22 12 32 2c10 10 10 22 0 31ZM32 33C19 31 12 22 14 9c8 2 11 6 12 9M32 33c13-2 20-11 18-24-8 2-11 6-12 9M32 33C18 36 7 31 2 20c5-2 9-1 13 1M32 33c14 3 25-2 30-13-5-2-9-1-13 1" />
    </svg>
  );
}

export function SectionHeading({ title, lead, light, className }: { title: string; lead?: string; light?: boolean; className?: string }) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <Lotus className={cn("mb-3 w-12", light ? "text-gold-light" : "text-saffron-deep")} />
      <h2 className={cn("text-[2rem] sm:text-[2.75rem]", light ? "text-ivory" : "text-maroon-800")}>{title}</h2>
      {lead && <p className={cn("mt-3 text-lg", light ? "text-cream" : "text-ink-soft")}>{lead}</p>}
    </div>
  );
}
