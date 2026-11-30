import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";

export const metadata = { title: "Login / Register", robots: { index: false } };

export default function LoginPage() {
  return (
    <PageShell title="Login / Register">
      <p>सदस्य पोर्टल अभी निर्माणाधीन है। लॉगिन और पंजीकरण की सुविधा शीघ्र उपलब्ध होगी।</p>
      <p>सदस्यता के लिए आप अभी <Link href="/#join">आवेदन फ़ॉर्म</Link> भर सकते हैं।</p>
    </PageShell>
  );
}
