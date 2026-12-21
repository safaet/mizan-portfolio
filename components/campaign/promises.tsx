import type { SiteConfig } from "@/lib/cms"
import { PromiseIcon } from "@/components/campaign/promise-icon"
import { PromiseAccordion } from "@/components/campaign/promise-accordion"

const digits = ["১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯", "১০", "১১", "১২", "১৩", "১৪", "১৫", "১৬", "১৭", "১৮"]

export function Promises({ siteConfig }: { siteConfig: SiteConfig }) {
  return (
    <section id="promises" className="border-y border-border-strong bg-soft-surface">
      <div className="site-container py-12 md:py-[88px]">
        <div className="mx-auto mb-8 max-w-[47.5rem] text-center md:mb-13">
          <p className="eyebrow mb-3 text-highlight-deep">অঙ্গীকার</p>
          <h2 className="section-title text-primary">{siteConfig.sectionTitles.promises}</h2>
          <div className="gold-rule my-4 justify-center md:my-5.5">
            <span />
          </div>
          <p className="text-[0.90625rem] leading-[1.8] text-muted-foreground md:text-lg">
            {siteConfig.sectionTitles.promisesSubtitle}
          </p>
        </div>

        {/* Phone: one tappable row per promise, so fourteen of them stay scannable. */}
        <PromiseAccordion promises={siteConfig.promises} className="lg:hidden" />

        {/* Desktop: the full grid, nothing hidden. */}
        <div className="hidden gap-5.5 lg:grid lg:grid-cols-3">
          {siteConfig.promises.map((promise, index) => (
            <article
              key={promise.title}
              className="relative rounded-2xl border border-border bg-surface p-7 transition duration-200 hover:-translate-y-1 hover:border-highlight hover:shadow-[0_16px_36px_rgba(10,36,28,0.14)]"
            >
              <span aria-hidden="true" className="absolute end-6 top-5 font-serif text-[2.5rem] font-extrabold leading-none text-soft-surface">
                {digits[index] ?? index + 1}
              </span>
              <span className="mb-5 inline-flex size-[3.125rem] items-center justify-center rounded-[0.8125rem] bg-primary-tint">
                <PromiseIcon name={promise.icon} className="size-[1.5625rem] text-primary" />
              </span>
              <h3 className="mb-2.5 pe-9 font-serif text-xl font-bold leading-snug text-foreground">{promise.title}</h3>
              <p className="text-[0.96875rem] leading-[1.8] text-muted-foreground">{promise.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
