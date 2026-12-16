"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import type { SiteConfig } from "@/lib/cms"

export function Header({ siteConfig }: { siteConfig: SiteConfig }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface">
      <div className="site-container flex min-h-16 items-center justify-between gap-4">
        <Link href="#top" className="shrink-0 font-serif text-lg font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
          {siteConfig.shortName}
        </Link>
        <nav aria-label="প্রধান নেভিগেশন" className="hidden items-center gap-6 lg:flex">
          {siteConfig.navigation.map((item) => (
            <a key={item.href} href={item.href} className="min-h-11 py-2 text-sm font-medium text-primary transition-colors hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
              {item.label}
            </a>
          ))}
        </nav>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger render={<Button variant="outline" size="icon" className="size-11 lg:hidden" aria-label="মেনু খুলুন" /> }>
            <Menu aria-hidden="true" />
          </SheetTrigger>
          <SheetContent side="right" className="bg-surface">
            <SheetHeader>
              <SheetTitle className="font-serif text-xl">{siteConfig.shortName}</SheetTitle>
            </SheetHeader>
            <nav aria-label="মোবাইল নেভিগেশন" className="flex flex-col gap-1 px-4">
              {siteConfig.navigation.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-md px-3 font-medium text-foreground hover:bg-soft-surface focus-visible:outline-2 focus-visible:outline-primary">
                  {item.label}
                </a>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
