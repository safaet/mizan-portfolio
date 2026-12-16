import { siteConfig } from "@/lib/site-config"

export function Letter() {
  return (
    <section id="letter" aria-labelledby="letter-title" className="bg-background">
      <div className="site-container section-padding">
        <article className="mx-auto max-w-4xl rounded-2xl border border-border bg-soft-surface px-6 py-10 sm:px-10 sm:py-12">
          <h2 id="letter-title" className="text-center font-serif text-2xl font-bold leading-relaxed text-ink sm:text-3xl">{siteConfig.letter.title}</h2>
          <p className="mt-6 text-lg leading-[1.9] text-ink">{siteConfig.letter.body}</p>
          <p className="mt-6 text-right font-serif text-lg font-bold text-primary">— {siteConfig.letter.signature}</p>
        </article>
      </div>
    </section>
  )
}
