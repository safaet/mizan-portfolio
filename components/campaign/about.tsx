import type { SiteConfig } from "@/lib/cms"

export function About({ siteConfig }: { siteConfig: SiteConfig }) {
  return (
    <section id="about" className="scroll-mt-16 bg-background">
      <div className="site-container grid gap-10 py-14 md:grid-cols-[1fr_330px] md:items-start md:gap-16 md:py-20">
        <div>
          <h2 className="section-title mb-5">{siteConfig.sectionTitles.about}</h2>
          <div className="flex flex-col gap-3 text-base leading-relaxed text-muted-foreground">
            {siteConfig.bio.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <dl className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 md:p-6">
          {siteConfig.facts.map((fact) => <div key={fact.label}><dt className="text-sm text-muted-foreground">{fact.label}</dt><dd className="mt-1 font-semibold leading-relaxed text-foreground">{fact.value}</dd></div>)}
        </dl>
      </div>
    </section>
  )
}
