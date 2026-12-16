"use client"

import { useState } from "react"
import { Menu, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { siteConfig } from "@/lib/site-config"

export function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface shadow-sm">
      <div className="site-container flex min-h-16 items-center justify-between gap-4">
        <a href="#top" className="shrink-0 font-serif text-lg font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
          {siteConfig.shortName}
        </a>
        <nav aria-label={siteConfig.ui.primaryNavigation} className="hidden items-center gap-5 lg:flex">
          {siteConfig.navigation.map((item) => (
            <a key={item.href} href={item.href} className="flex min-h-11 items-center text-sm font-semibold text-ink transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
              {item.label}
            </a>
          ))}
        </nav>
        <a href={siteConfig.contact.facebookPage} target="_blank" rel="noopener noreferrer" className="hidden min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:inline-flex">
          <Share2 aria-hidden="true" className="size-4" />
          {siteConfig.ui.facebookPage}
        </a>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger render={<Button variant="outline" size="icon" className="size-11 border-border text-ink lg:hidden" aria-label={siteConfig.ui.openMenu} /> }>
            <Menu aria-hidden="true" />
          </SheetTrigger>
          <SheetContent side="right" className="bg-surface">
            <SheetHeader>
              <SheetTitle className="font-serif text-xl text-ink">{siteConfig.shortName}</SheetTitle>
            </SheetHeader>
            <nav aria-label={siteConfig.ui.mobileNavigation} className="flex flex-col gap-1 px-4">
              {siteConfig.navigation.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-md px-3 font-medium text-ink hover:bg-soft-surface focus-visible:outline-2 focus-visible:outline-primary">
                  {item.label}
                </a>
              ))}
              <a href={siteConfig.contact.facebookPage} target="_blank" rel="noopener noreferrer" className="mt-2 flex min-h-12 items-center gap-2 rounded-md bg-primary px-3 font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                <Share2 aria-hidden="true" className="size-4" />
                {siteConfig.ui.facebookPage}
              </a>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
