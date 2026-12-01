import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";

export const metadata = { title: "Member Login", robots: { index: false } };

export default function LoginPage() {
  return (
    <PageShell title="Member Login">
      <p>सदस्य पोर्टल अभी निर्माणाधीन है। लॉगिन की सुविधा शीघ्र उपलब्ध होगी।</p>
      <p>सदस्यता के लिए आप अभी <Link href="/register">आवेदन फ़ॉर्म</Link> भर सकते हैं।</p>
    </PageShell>
  );
}
