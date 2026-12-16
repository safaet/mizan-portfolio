import type { SiteConfig } from "@/lib/cms"

export function PastWork({ siteConfig }: { siteConfig: SiteConfig }) {
  return (
    <section id="work" className="scroll-mt-16 bg-background">
      <div className="site-container py-14 md:py-20">
        <h2 className="section-title mb-6">{siteConfig.sectionTitles.work}</h2>
        <ol className="flex flex-col gap-3">
          {siteConfig.pastWork.map((item, index) => <li key={`${item.year}-${index}`} className="grid gap-2 rounded-xl border border-border bg-surface p-5 sm:grid-cols-[100px_1fr] sm:gap-6">
            <p className="font-serif font-bold text-primary">{item.year}</p>
            <div><h3 className="font-serif font-bold text-foreground">{item.title}</h3><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.body}</p></div>
          </li>)}
        </ol>
      </div>
    </section>
  )
}
