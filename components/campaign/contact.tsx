import Link from "next/link"
import { MapPin, Phone, UserRound } from "lucide-react"
import { FacebookIcon } from "@/components/campaign/facebook-icon"
import type { SiteConfig } from "@/lib/cms"

export function Contact({ siteConfig }: { siteConfig: SiteConfig }) {
  const { contact } = siteConfig
  const phoneDigits = contact.phone.replace(/[^+\d]/g, "")
  const phoneHref = phoneDigits.replace(/\D/g, "").length >= 7 ? `tel:${phoneDigits}` : undefined

  return (
    <footer id="contact" className="jaali jaali-faint bg-ink text-white">
      <div aria-hidden="true" className="h-1 bg-highlight" />
      <div className="site-container py-12 md:py-[66px] md:pb-9">
        <div className="flex flex-col gap-10 md:flex-row md:flex-wrap md:items-start md:gap-14">
          <div className="md:min-w-0 md:flex-[999_1_26.25rem]">
            <div className="inline-flex items-center gap-3.5">
              <span className="inline-flex size-13 items-center justify-center rounded-full border-[1.5px] border-highlight font-serif text-[1.625rem] font-bold leading-none text-highlight-soft">
                ম
              </span>
              <span className="font-serif text-xl font-bold md:text-[1.625rem]">{siteConfig.name}</span>
            </div>
            <p className="mt-5 max-w-[32.5rem] text-[0.90625rem] leading-[1.9] text-primary-tint/80 md:text-[1.0625rem]">
              {siteConfig.slogan}
            </p>
          </div>

          <nav aria-label="দ্রুত লিঙ্ক" className="md:flex-[1_1_12.5rem]">
            <h2 className="mb-4 text-[0.90625rem] font-semibold tracking-[0.1em] text-highlight-soft">দ্রুত লিঙ্ক</h2>
            <ul className="m-0 flex list-none flex-col p-0">
              {siteConfig.navigation.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="flex min-h-11 items-center text-[0.96875rem] text-primary-tint/90 transition-colors hover:text-highlight-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:flex-[1_1_15rem]">
            <h2 className="mb-4 text-[0.90625rem] font-semibold tracking-[0.1em] text-highlight-soft">যোগাযোগ</h2>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <Phone aria-hidden="true" className="mt-1 size-4 shrink-0 text-highlight" />
                <span className="flex min-w-0 flex-col">
                  <span className="text-[0.78125rem] text-primary-tint/60">ফোন</span>
                  {phoneHref ? (
                    <a
                      href={phoneHref}
                      className="font-semibold hover:text-highlight-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight"
                    >
                      {contact.phone}
                    </a>
                  ) : (
                    <span className="font-semibold leading-snug">{contact.phone}</span>
                  )}
                </span>
              </div>

              <a
                href={contact.facebookPage}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-start gap-3 hover:text-highlight-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight"
              >
                <FacebookIcon className="mt-1 size-4 shrink-0 text-highlight" />
                <span className="flex min-w-0 flex-col">
                  <span className="text-[0.78125rem] text-primary-tint/60">ফেসবুক</span>
                  <span className="font-semibold">ফেসবুক পেজ</span>
                </span>
              </a>

              <a
                href={contact.facebookProfile}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-start gap-3 hover:text-highlight-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight"
              >
                <UserRound aria-hidden="true" className="mt-1 size-4 shrink-0 text-highlight" />
                <span className="flex min-w-0 flex-col">
                  <span className="text-[0.78125rem] text-primary-tint/60">ব্যক্তিগত প্রোফাইল</span>
                  <span className="font-semibold">প্রোফাইল দেখুন</span>
                </span>
              </a>

              <div className="flex items-start gap-3">
                <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0 text-highlight" />
                <span className="flex min-w-0 flex-col">
                  <span className="text-[0.78125rem] text-primary-tint/60">নির্বাচনী এলাকা</span>
                  <span className="font-semibold leading-snug">{contact.office}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-6 md:mt-12 md:flex-row md:flex-wrap md:items-center md:justify-between">
          <p className="m-0 text-[0.8125rem] leading-relaxed text-primary-tint/55 md:text-[0.90625rem]">
            {siteConfig.name} · {siteConfig.position} · {siteConfig.union}
          </p>
          <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem] text-primary-tint/55 md:text-[0.90625rem]">
            <span>{siteConfig.electionLabel}</span>
            <Link
              href="/privacy"
              className="underline underline-offset-4 hover:text-highlight-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight"
            >
              গোপনীয়তা নীতি
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
