import { CalendarDays, Clock3, Vote } from "lucide-react"
import { siteConfig } from "@/lib/site-config"

export function VoteInfo() {
  const stats = [
    siteConfig.vote.date ? { label: siteConfig.ui.voteDate, value: siteConfig.vote.date, Icon: CalendarDays } : null,
    siteConfig.vote.time ? { label: siteConfig.ui.voteTime, value: siteConfig.vote.time, Icon: Clock3 } : null,
    siteConfig.symbolName ? { label: siteConfig.ui.voteSymbol, value: `${siteConfig.symbolName} মার্কা`, Icon: Vote } : null,
  ].filter((stat) => stat !== null)

  return (
    <section id="vote" aria-labelledby="vote-title" className="bg-soft-surface">
      <div className="site-container section-padding">
        <h2 id="vote-title" className="section-title mb-8">{siteConfig.sections.vote}</h2>
        {stats.length > 0 && (
          <div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map(({ label, value, Icon }) => (
              <article key={label} className="rounded-2xl border border-border bg-surface p-5">
                <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-highlight/35 text-primary"><Icon aria-hidden="true" className="size-5" /></div>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className="mt-1 font-serif text-lg font-bold text-ink">{value}</p>
              </article>
            ))}
          </div>
        )}
        <p className="max-w-4xl rounded-xl border-l-4 border-accent-red bg-surface px-5 py-4 leading-relaxed text-ink">
          {siteConfig.ui.pollingHelpBefore}
          <a href={siteConfig.vote.pollingStationUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline decoration-highlight decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{siteConfig.ui.pollingLinkText}</a>
          {siteConfig.ui.pollingHelpAfter}
        </p>
      </div>
    </section>
  )
}
