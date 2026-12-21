import { existsSync } from "node:fs"
import path from "node:path"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type { SiteConfig } from "@/lib/cms"

const hasPublicImage = (src: string) => src.startsWith("/") && existsSync(path.join(process.cwd(), "public", src.slice(1)))

const badgeClass =
  "items-center gap-2.5 rounded-full border border-highlight/55 bg-highlight-soft/15 px-[1.125rem] py-2 text-[0.8125rem] font-semibold text-highlight-soft sm:text-sm"

export function Hero({ siteConfig }: { siteConfig: SiteConfig }) {
  const isRemotePhoto = siteConfig.photo.startsWith("https://")
  const hasPhoto = isRemotePhoto || hasPublicImage(siteConfig.photo)
  const hasSymbol = hasPublicImage(siteConfig.symbolImage)

  return (
    <section id="top" aria-labelledby="hero-title" className="jaali bg-primary text-primary-foreground">
      <div className="site-container flex flex-col items-center gap-6 py-10 text-center md:flex-row md:items-center md:gap-16 md:py-[72px] md:text-start lg:py-20">
        <p className="order-1 m-0 md:hidden">
          <span className={`inline-flex ${badgeClass}`}>
            <span className="size-[7px] shrink-0 rounded-full bg-highlight" />
            {siteConfig.electionLabel} · {siteConfig.position}
          </span>
        </p>

        <div className="order-3 w-full max-w-2xl md:order-1 md:flex-[999_1_32.5rem]">
          <span className={`hidden md:inline-flex ${badgeClass}`}>
            <span className="size-[7px] shrink-0 rounded-full bg-highlight" />
            {siteConfig.electionLabel} · {siteConfig.position}
          </span>

          <h1
            id="hero-title"
            className="text-balance font-serif md:mt-5 md:text-balance text-[2.0625rem] font-extrabold leading-[1.26] text-white sm:text-5xl lg:text-[4.5rem] lg:leading-[1.16]"
          >
            {siteConfig.name}
          </h1>

          <div className="mt-3.5 flex items-center justify-center gap-3.5 md:mt-6 md:justify-start">
            <span className="h-[2px] w-6 shrink-0 bg-highlight md:w-14" />
            <span className="text-[0.9375rem] text-primary-tint/90 md:text-[1.0625rem]">
              {siteConfig.union}, {siteConfig.upazila}, {siteConfig.district}
            </span>
            <span className="h-[2px] w-6 shrink-0 bg-highlight md:hidden" />
          </div>

          <p className="mx-auto mt-4 max-w-[38.75rem] text-[0.96875rem] leading-[1.85] text-primary-tint md:mt-6 md:border-s-[3px] md:border-highlight md:ps-5.5 md:text-[1.3125rem] md:leading-[1.75]">
            {siteConfig.slogan}
          </p>

          <div className="mt-6 flex flex-col gap-3 md:mt-9 md:flex-row md:flex-wrap">
            <Link
              href="#promises"
              className="inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[0.625rem] bg-highlight px-7 text-base font-bold text-ink transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:text-[1.0625rem]"
            >
              {siteConfig.promises.length > 0 && `${toBengaliDigits(siteConfig.promises.length)} দফা `}অঙ্গীকার দেখুন
              <ArrowLeft aria-hidden="true" className="size-[18px] rotate-180" />
            </Link>
            <Link
              href="#feedback"
              className="inline-flex min-h-[54px] items-center justify-center rounded-[0.625rem] border-[1.5px] border-white/60 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:text-[1.0625rem]"
            >
              আপনার সমস্যা জানান
            </Link>
          </div>
        </div>

        <div className="order-2 w-full max-w-[11rem] sm:max-w-[15rem] md:order-2 md:max-w-[25rem] md:flex-[1_1_22.5rem]">
          <div className="arch border border-highlight/50 bg-white/5 p-2 md:p-3">
            <div className="arch relative aspect-4/5 overflow-hidden bg-primary-tint">
              {hasPhoto ? (
                <Image
                  src={siteConfig.photo}
                  alt={siteConfig.name}
                  fill
                  priority
                  sizes="(max-width: 768px) 70vw, 400px"
                  unoptimized={isRemotePhoto}
                  className="object-cover object-top"
                />
              ) : (
                <span className="flex h-full items-center justify-center text-sm text-ink">প্রার্থীর ছবি</span>
              )}
            </div>
          </div>

          <div className="mt-4 hidden items-center gap-4 rounded-[0.875rem] bg-background p-4 text-start md:flex">
            <span className="relative flex size-[62px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-highlight/70 bg-soft-surface text-center text-xs leading-tight text-highlight-deep">
              {hasSymbol ? (
                <Image src={siteConfig.symbolImage} alt={siteConfig.symbolName} fill sizes="62px" className="object-contain p-2" />
              ) : (
                "প্রতীক"
              )}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[0.8125rem] tracking-wide text-muted-foreground">নির্বাচনী প্রতীক</span>
              <span className="font-serif text-[1.0625rem] font-bold leading-snug text-primary">{siteConfig.symbolName}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

function toBengaliDigits(value: number) {
  return String(value).replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)])
}
