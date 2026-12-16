import { existsSync } from "node:fs"
import path from "node:path"
import Image from "next/image"
import Link from "next/link"
import type { SiteConfig } from "@/lib/cms"

const hasPublicImage = (src: string) => src.startsWith("/") && existsSync(path.join(process.cwd(), "public", src.slice(1)))

export function Hero({ siteConfig }: { siteConfig: SiteConfig }) {
  const isRemotePhoto = siteConfig.photo.startsWith("https://")
  const hasPhoto = isRemotePhoto || hasPublicImage(siteConfig.photo)
  const hasSymbol = hasPublicImage(siteConfig.symbolImage)
  return (
    <section id="top" aria-labelledby="hero-title" className="bg-primary text-primary-foreground">
      <div className="site-container grid items-center gap-10 py-14 md:min-h-[620px] md:grid-cols-[minmax(0,1fr)_320px] md:gap-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="max-w-3xl">
          <p className="mb-5 inline-flex rounded-full bg-highlight px-4 py-2 text-sm font-bold text-ink">{siteConfig.electionLabel} · {siteConfig.position}</p>
          <h1 id="hero-title" className="mb-4 font-serif text-balance text-4xl font-bold leading-[1.3] text-white sm:text-5xl lg:text-6xl">{siteConfig.name}</h1>
          <p className="mb-4 text-lg leading-relaxed text-white/95">{siteConfig.union}, {siteConfig.upazila}, {siteConfig.district}</p>
          <p className="mb-7 max-w-2xl text-base leading-relaxed text-white/85">{siteConfig.slogan}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="#promises" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-primary transition-colors hover:bg-primary-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">অঙ্গীকার দেখুন</Link>
            <Link href="#volunteer" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white bg-transparent px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">স্বেচ্ছাসেবক হোন</Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[280px] md:mx-0 md:justify-self-end lg:max-w-[320px]">
          <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl bg-primary-tint text-center text-sm text-ink">
            {hasPhoto ? <Image src={siteConfig.photo} alt={siteConfig.name} fill sizes="(max-width: 768px) 80vw, 320px" unoptimized={isRemotePhoto} className="scale-105 object-cover" /> : <span>প্রার্থীর ছবি</span>}
          </div>
          <div className="mt-3 flex items-center gap-4 rounded-xl bg-white p-3 text-ink">
            <div className="relative flex size-[72px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-soft-surface text-xs">
              {hasSymbol ? <Image src={siteConfig.symbolImage} alt={siteConfig.symbolName} fill sizes="72px" className="object-contain p-2" /> : <span>প্রতীক</span>}
            </div>
            <div><p className="text-sm text-muted-foreground">নির্বাচনী প্রতীক</p><p className="font-serif font-bold">{siteConfig.symbolName}</p></div>
          </div>
        </div>
      </div>
    </section>
  )
}
