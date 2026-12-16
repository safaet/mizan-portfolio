import Image from "next/image"
import { Share2 } from "lucide-react"
import { siteConfig } from "@/lib/site-config"

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="border-b-4 border-highlight bg-primary text-primary-foreground">
      <div className="site-container grid items-center gap-10 py-14 md:min-h-[620px] md:grid-cols-[minmax(0,1fr)_320px] md:gap-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-semibold tracking-wide text-primary-foreground/90">{siteConfig.bismillah}</p>
          <p className="mb-3 font-serif text-2xl font-bold leading-relaxed text-balance sm:text-3xl">{siteConfig.tagline}</p>
          <p className="mb-6 max-w-2xl text-base leading-relaxed text-primary-foreground/90 sm:text-lg">{siteConfig.subTagline}</p>
          <p className="mb-5 inline-flex rounded-full bg-highlight px-4 py-2 text-sm font-bold text-ink">{siteConfig.electionLabel}</p>
          <h1 id="hero-title" className="mb-3 font-serif text-balance text-[clamp(2.5rem,6vw,4.25rem)] font-bold leading-[1.3] text-primary-foreground">{siteConfig.name}</h1>
          <p className="mb-4 text-base leading-relaxed text-primary-foreground/95">{siteConfig.position} · {siteConfig.union}, {siteConfig.upazila}, {siteConfig.district}</p>
          <p className="mb-7 max-w-2xl text-base leading-relaxed text-primary-foreground/90">{siteConfig.appeal}</p>
          <div className="flex flex-wrap gap-3">
            <a href="#vision" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-primary-foreground px-5 text-sm font-bold text-primary transition-colors hover:bg-soft-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground">{siteConfig.ui.heroVision}</a>
            <a href={siteConfig.contact.facebookPage} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-primary-foreground/80 px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground">
              <Share2 aria-hidden="true" className="size-4" />
              {siteConfig.ui.followFacebook}
            </a>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[320px] md:max-w-none md:justify-self-end">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border-4 border-primary-foreground/90 bg-soft-surface shadow-xl">
            <Image src={siteConfig.photo} alt={siteConfig.ui.photoAlt} fill sizes="(max-width: 767px) 80vw, 360px" priority unoptimized className="scale-105 object-cover" />
          </div>
          {siteConfig.symbolName && (
            <div className="mt-4 flex items-center gap-4 rounded-xl bg-primary-foreground p-3 text-ink">
              {siteConfig.symbolImage && <div className="relative size-[72px] shrink-0 overflow-hidden rounded-lg bg-soft-surface"><Image src={siteConfig.symbolImage} alt={siteConfig.symbolName} fill sizes="72px" className="object-contain p-2" /></div>}
              <p className="font-serif text-lg font-bold">{siteConfig.symbolName} {siteConfig.ui.symbolVoteText}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
