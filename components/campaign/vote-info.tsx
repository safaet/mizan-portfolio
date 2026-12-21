import { CalendarDays, Clock, SquareCheckBig, SquareArrowOutUpRight } from "lucide-react"
import type { SiteConfig } from "@/lib/cms"

const bnDigits = (value: string) => value.replace(/[0-9]/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)])

export function VoteInfo({ siteConfig }: { siteConfig: SiteConfig }) {
  const [beforeLink, afterLink] = siteConfig.pollingHelp.split(siteConfig.pollingLinkText)
  const hasInlineLink = afterLink !== undefined

  const cards = [
    { label: "ভোটের তারিখ", value: siteConfig.vote.date, Icon: CalendarDays },
    { label: "ভোটগ্রহণের সময়", value: siteConfig.vote.time, Icon: Clock },
    { label: "প্রতীক", value: siteConfig.symbolName, Icon: SquareCheckBig },
  ]

  return (
    <section id="vote" className="jaali jaali-faint bg-primary text-white">
      <div className="site-container py-12 md:py-20">
        <p className="eyebrow mb-3 text-highlight-soft">ভোটের তথ্য</p>
        <h2 className="section-title mb-6 text-white md:mb-10">ভোট দিতে যা জানা দরকার</h2>

        <div className="grid gap-3 md:grid-cols-3 md:gap-5.5">
          {cards.map(({ label, value, Icon }) => (
            <div
              key={label}
              className="flex items-center gap-3.5 rounded-[0.875rem] border border-highlight/40 bg-white/7 p-4.5 md:flex-col md:items-start md:gap-0 md:rounded-2xl md:p-6.5"
            >
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-highlight-soft/15 md:size-auto md:rounded-none md:bg-transparent">
                <Icon aria-hidden="true" className="size-[1.3125rem] text-highlight-soft md:size-6.5" strokeWidth={1.7} />
              </span>
              <span className="min-w-0 md:mt-4.5">
                <span className="block text-[0.78125rem] tracking-wide text-on-dark-muted">{label}</span>
                <span className="mt-1 block font-serif text-[1.03125rem] font-bold leading-snug md:text-[1.3125rem]">
                  {bnDigits(value)}
                </span>
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-3.5 rounded-e-xl border-s-[3px] border-highlight bg-highlight-soft/12 p-4.5 md:mt-6.5 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-5 md:p-6.5">
          <p className="m-0 text-[0.90625rem] leading-[1.85] text-primary-tint md:flex-[999_1_28.75rem] md:text-[1.0625rem]">
            {hasInlineLink ? beforeLink : siteConfig.pollingHelp}
          </p>
          <a
            href={siteConfig.vote.pollingStationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-[0.625rem] bg-background px-6 font-bold text-primary transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight md:text-base"
          >
            {siteConfig.pollingLinkText}
            <SquareArrowOutUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </section>
  )
}
