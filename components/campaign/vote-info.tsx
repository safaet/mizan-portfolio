import type { SiteConfig } from "@/lib/cms"

const bnDigits = (value: string) => value.replace(/[0-9]/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)])

export function VoteInfo({ siteConfig }: { siteConfig: SiteConfig }) {
  const [beforeLink, afterLink] = siteConfig.pollingHelp.split(siteConfig.pollingLinkText)
  return (
    <section id="vote" className="scroll-mt-16 bg-soft-surface">
      <div className="site-container py-14 md:py-20">
        <h2 className="section-title mb-6">{siteConfig.sectionTitles.vote}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[{ label: "ভোটের তারিখ", value: siteConfig.vote.date }, { label: "ভোটগ্রহণের সময়", value: siteConfig.vote.time }, { label: "প্রতীক", value: siteConfig.symbolName }].map((stat) => <div key={stat.label} className="rounded-xl bg-surface p-5"><p className="text-sm text-muted-foreground">{stat.label}</p><p className="mt-1 font-serif text-lg font-bold text-foreground">{bnDigits(stat.value)}</p></div>)}
        </div>
        <p className="mt-5 text-sm leading-relaxed text-foreground">{beforeLink}<a href={siteConfig.vote.pollingStationUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{siteConfig.pollingLinkText}</a>{afterLink}</p>
      </div>
    </section>
  )
}
