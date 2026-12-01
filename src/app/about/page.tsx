import { Activities } from "@/components/sections/activities";
import { Objectives } from "@/components/sections/objectives";
import { PageShell } from "@/components/layout/page-shell";
import { aboutParagraphs } from "@/content/site";

export const metadata = { title: "हमारे बारे में", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <>
      <PageShell title="हमारे बारे में">{aboutParagraphs.map((p) => <p key={p}>{p}</p>)}</PageShell>
      <Objectives />
      <Activities />
    </>
  );
}
