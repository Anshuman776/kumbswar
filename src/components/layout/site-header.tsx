"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { HandHeart, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { navItems, site } from "@/content/site";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="sticky top-0 z-40 border-b border-gold bg-maroon-900 text-ivory">
      <div className="shell flex h-18 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 text-ivory sm:gap-3">
          <Image src="/images/logo.png" alt="" width={52} height={52} priority className="size-10 shrink-0 sm:size-13" />
          <span className="font-display text-base leading-tight whitespace-nowrap sm:text-xl">
            श्री कुम्भेश्वर <span className="block">महादेव धाम</span>
          </span>
        </Link>
        <nav aria-label="मुख्य" className="hidden items-center gap-5 text-[0.95rem] font-medium xl:flex">
          {navItems.map((n) => (
            <Link key={n.href} href={n.href} className="py-2 whitespace-nowrap decoration-saffron decoration-2 underline-offset-8 hover:text-gold-light hover:underline">{n.label}</Link>
          ))}
          <Link href="/login" className="border-l border-gold/60 py-1 pl-5 whitespace-nowrap hover:text-gold-light">Login / Register</Link>
          <Button asChild variant="bhagwa"><Link href="/#donate"><HandHeart aria-hidden /> सहयोग करें</Link></Button>
        </nav>
        <div className="flex items-center gap-1 sm:gap-2 xl:hidden">
          <Button asChild variant="bhagwa" className="px-3 text-sm sm:px-5 sm:text-base"><Link href="/#donate">सहयोग करें</Link></Button>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger aria-label="मेनू खोलें" className="grid size-11 cursor-pointer place-items-center rounded-md text-ivory"><Menu aria-hidden /></Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-maroon-950/60" />
              <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 right-0 z-50 flex w-[min(22rem,88vw)] flex-col overflow-y-auto bg-ivory p-5 text-ink">
                <div className="flex items-center justify-between">
                  <Dialog.Title className="text-xl text-maroon-800">{site.name}</Dialog.Title>
                  <Dialog.Close aria-label="मेनू बंद करें" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-md"><X aria-hidden /></Dialog.Close>
                </div>
                <nav aria-label="मोबाइल" className="mt-4 flex flex-col text-lg">
                  {[...navItems, { label: "Login / Register", href: "/login" }].map((n) => (
                    <Link key={n.href} href={n.href} onClick={close} className="border-b border-line py-3">{n.label}</Link>
                  ))}
                </nav>
                <Button asChild size="lg" className="mt-6"><Link href="/#donate" onClick={close}><HandHeart aria-hidden /> सहयोग करें</Link></Button>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
