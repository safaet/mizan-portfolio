import { siteConfig } from "@/lib/site-config"

export function Political() {
  if (!siteConfig.showPolitical) return null

  return (
    <section id="political" aria-labelledby="political-title" className="bg-background">
      <div className="site-container section-padding">
        <h2 id="political-title" className="section-title mb-8">{siteConfig.sections.political}</h2>
        <article className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <p className="text-lg leading-[1.8] text-ink">{siteConfig.political}</p>
        </article>
      </div>
    </section>
  )
}
