"use client"

import { useState } from "react"
import Link from "next/link"
import { CalendarDays, Menu, MapPin, MessageCircle, X } from "lucide-react"
import { FacebookIcon } from "@/components/campaign/facebook-icon"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import type { SiteConfig } from "@/lib/cms"

export function Header({ siteConfig }: { siteConfig: SiteConfig }) {
  const [open, setOpen] = useState(false)
  const whatsappHref = siteConfig.whatsappNumber ? `https://wa.me/${siteConfig.whatsappNumber}` : undefined

  return (
    <>
      <div className="bg-ink text-sm text-primary-tint/85">
        <div className="site-container flex min-h-[42px] flex-wrap items-center justify-between gap-4 py-1">
          <span className="inline-flex items-center gap-2">
            <MapPin aria-hidden="true" className="size-3.5 text-highlight" />
            {siteConfig.union} · {siteConfig.upazila} · {siteConfig.district}
          </span>
          <span className="text-highlight-soft">{siteConfig.electionLabel}</span>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-highlight/30 bg-primary shadow-[0_2px_20px_rgba(7,28,22,0.25)]">
        <div className="site-container flex min-h-[74px] items-center justify-between gap-5">
          <Link
            href="#top"
            className="inline-flex shrink-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-highlight"
          >
            <span className="inline-flex size-11 items-center justify-center rounded-full border-[1.5px] border-highlight text-[1.375rem] font-bold leading-none text-highlight-soft">
              ম
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[1.1875rem] font-bold text-white">{siteConfig.shortName}</span>
              <span className="text-xs tracking-wide text-on-dark-muted">{siteConfig.position}</span>
            </span>
          </Link>

          <nav aria-label="প্রধান নেভিগেশন" className="hidden items-center gap-6 lg:flex">
            {siteConfig.navigation.slice(0, 5).map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center border-b-2 border-transparent text-[0.9375rem] text-primary-tint transition-colors hover:border-highlight hover:text-highlight-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-highlight"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#volunteer"
              className="inline-flex min-h-11 items-center rounded-full bg-highlight px-[1.375rem] text-[0.9375rem] font-bold text-ink transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              স্বেচ্ছাসেবক হোন
            </a>
          </nav>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <button
                  type="button"
                  aria-label="মেনু খুলুন"
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-[0.625rem] border border-highlight/50 text-highlight-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight lg:hidden"
                />
              }
            >
              <Menu aria-hidden="true" className="size-5" />
            </SheetTrigger>

            <SheetContent
              side="right"
              showCloseButton={false}
              className="jaali w-full max-w-sm gap-0 border-l-0 bg-primary p-0 text-white"
            >
              <SheetTitle className="sr-only">নেভিগেশন মেনু</SheetTitle>
              <div className="flex min-h-[64px] items-center justify-between gap-3 border-b border-highlight/30 px-4">
                <span className="inline-flex items-center gap-2.5">
                  <span className="inline-flex size-[38px] items-center justify-center rounded-full border-[1.5px] border-highlight text-[1.1875rem] font-bold leading-none text-highlight-soft">
                    ম
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="text-base font-bold text-white">{siteConfig.shortName}</span>
                    <span className="text-[0.6875rem] text-on-dark-muted">{siteConfig.position}</span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="মেনু বন্ধ করুন"
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-[0.625rem] border border-highlight/50 text-highlight-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight"
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
              </div>

              <nav aria-label="মোবাইল নেভিগেশন" className="flex-1 overflow-y-auto px-4 pt-2.5">
                {siteConfig.navigation.map((item, index) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-[58px] items-center justify-between gap-3 text-lg font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight ${
                      index < siteConfig.navigation.length - 1 ? "border-b border-white/10" : ""
                    }`}
                  >
                    {item.label}
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px] shrink-0 fill-none stroke-highlight stroke-[2.2]">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </a>
                ))}
              </nav>

              <div className="flex flex-col gap-3 p-4">
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[0.625rem] bg-highlight text-[1.03125rem] font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <MessageCircle aria-hidden="true" className="size-[19px]" />
                    হোয়াটসঅ্যাপে যোগাযোগ
                  </a>
                )}
                <a
                  href={siteConfig.contact.facebookPage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[0.625rem] border-[1.5px] border-white/55 text-[1.03125rem] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight"
                >
                  <FacebookIcon className="size-[19px] text-highlight-soft" />
                  ফেসবুক পেজ
                </a>
                <div className="mt-1.5 flex items-center gap-3 rounded-xl border border-highlight/35 bg-highlight-soft/10 px-4 py-3.5">
                  <CalendarDays aria-hidden="true" className="size-5 shrink-0 text-highlight-soft" />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-xs text-on-dark-muted">ইউনিয়ন পরিষদ নির্বাচন</span>
                    <span className="text-base font-bold text-highlight-soft">২০২৭</span>
                  </span>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>
    </>
  )
}
