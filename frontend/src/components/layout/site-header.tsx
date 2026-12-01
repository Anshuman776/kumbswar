"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { navItems, site } from "@/content/site";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const isActive = (href: string) => path === href || (href !== "/" && path.startsWith(`${href}/`));
  const current = (href: string) => (isActive(href) ? "page" : undefined);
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
        <nav aria-label="मुख्य" className="hidden items-center gap-5 font-medium xl:flex">
          {navItems.map((n) => n.href === "/register" ? (
            <Button key={n.href} asChild variant="bhagwa" className={isActive(n.href) ? "bg-gold-light" : undefined}><Link href={n.href} aria-current={current(n.href)}>{n.label}</Link></Button>
          ) : (
            <Link key={n.href} href={n.href} aria-current={current(n.href)} className="border-b-2 border-transparent py-1.5 whitespace-nowrap transition-colors hover:text-gold-light aria-[current=page]:border-gold aria-[current=page]:text-gold-light">{n.label}</Link>
          ))}
        </nav>
        <div className="xl:hidden">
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
                  {navItems.map((n) => (
                    <Link key={n.href} href={n.href} onClick={close} aria-current={current(n.href)} className="border-b border-line border-l-4 border-l-transparent px-3 py-3 aria-[current=page]:border-l-maroon-800 aria-[current=page]:bg-cream aria-[current=page]:font-semibold aria-[current=page]:text-maroon-800">{n.label}</Link>
                  ))}
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
