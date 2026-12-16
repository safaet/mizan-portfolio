import { siteConfig } from "@/lib/site-config"

export function Social() {
  return (
    <section id="social" aria-labelledby="social-title" className="bg-soft-surface">
      <div className="site-container section-padding">
        <h2 id="social-title" className="section-title mb-8">{siteConfig.sections.social}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {siteConfig.socialRoles.map((item, index) => (
            <article key={`${item.org}-${index}`} className="rounded-2xl border border-border bg-surface p-5">
              <span className="mb-3 inline-flex min-h-8 items-center rounded-full bg-green-brand/10 px-3 py-1 text-sm font-bold text-green-brand">{item.role}</span>
              <h3 className="font-serif text-lg font-bold leading-relaxed text-ink">{item.org}</h3>
              {"note" in item && item.note && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.note}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
