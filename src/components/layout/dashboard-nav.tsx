"use client";

import { CreditCard, KeyRound, LayoutDashboard, Lock, User, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/forms/member-forms";

const items: [string, string, LucideIcon, boolean][] = [
  ["/dashboard", "Overview", LayoutDashboard, true],
  ["/dashboard/profile", "My Profile", User, true],
  ["/dashboard/subscription", "Membership & Payments", CreditCard, false],
  ["/dashboard/password", "Change Password", KeyRound, true],
];

export function DashboardNav({ active }: { active: boolean }) {
  const path = usePathname();
  return (
    <nav aria-label="सदस्य" className="grid overflow-hidden rounded-md border border-maroon-800 bg-white sm:grid-cols-2 lg:grid-cols-1 lg:self-start">
      {items.map(([href, label, Icon, needsActive]) =>
        needsActive && !active ? (
          <span key={href} className="flex min-h-11 items-center gap-3 px-4 py-2 whitespace-nowrap text-ink-soft/70"><Lock aria-hidden className="size-5" />{label}</span>
        ) : (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="flex min-h-11 items-center gap-3 px-4 py-2 whitespace-nowrap hover:bg-cream aria-[current=page]:bg-maroon-800 aria-[current=page]:text-ivory"><Icon aria-hidden className="size-5" />{label}</Link>
        ),
      )}
      <LogoutButton />
    </nav>
  );
}
