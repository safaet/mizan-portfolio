import { BriefcaseBusiness, Church, ClipboardCheck, GraduationCap, HandCoins, HeartHandshake, HeartPulse, House, Route, Scale, ShieldAlert, ShieldCheck, Tractor, type LucideIcon } from "lucide-react"
import type { SiteConfig } from "@/lib/cms"

const icons: Record<string, LucideIcon> = { ShieldCheck, Route, ShieldAlert, Scale, HandCoins, BriefcaseBusiness, HeartPulse, HeartHandshake, Church, GraduationCap, House, ClipboardCheck, Tractor }
const digits = ["১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯", "১০", "১১", "১২", "১৩", "১৪"]

export function Promises({ siteConfig }: { siteConfig: SiteConfig }) {
  return (
    <section id="promises" className="scroll-mt-16 border-y border-border bg-surface">
      <div className="site-container py-14 md:py-20">
        <h2 className="section-title">{siteConfig.sectionTitles.promises}</h2>
        <p className="mb-7 mt-2 text-muted-foreground">{siteConfig.sectionTitles.promisesSubtitle}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {siteConfig.promises.map((promise, index) => {
            const Icon = icons[promise.icon]
            return <article key={promise.title} className="rounded-2xl bg-background p-5">
              <div className="mb-3 flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-full bg-primary-tint text-sm font-bold text-primary">{digits[index]}</span><Icon aria-hidden="true" className="size-5 text-primary" /></div>
              <h3 className="mb-1 font-serif text-lg font-bold text-foreground">{promise.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{promise.body}</p>
            </article>
          })}
        </div>
      </div>
    </section>
  )
}
