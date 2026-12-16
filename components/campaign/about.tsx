import { GraduationCap, UserRound } from "lucide-react"
import { siteConfig } from "@/lib/site-config"

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="bg-background">
      <div className="site-container section-padding">
        <h2 id="about-title" className="section-title mb-10">{siteConfig.sections.about}</h2>
        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary"><UserRound aria-hidden="true" className="size-5" /></span>
              <h3 className="font-serif text-xl font-bold text-ink">{siteConfig.sections.personal}</h3>
            </div>
            <dl className="grid gap-x-6 gap-y-5 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-2 sm:p-7">
              {siteConfig.personal.map((item) => (
                <div key={item.label} className={item.label === "ঠিকানা" ? "sm:col-span-2" : undefined}>
                  <dt className="text-sm font-medium text-muted-foreground">{item.label}</dt>
                  <dd className="mt-1 font-semibold leading-relaxed text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-highlight/30 text-primary"><GraduationCap aria-hidden="true" className="size-5" /></span>
              <h3 className="font-serif text-xl font-bold text-ink">{siteConfig.sections.education}</h3>
            </div>
            <ol className="flex flex-col gap-0 border-l-2 border-highlight pl-5">
              {siteConfig.education.map((item) => (
                <li key={item.degree} className="relative pb-5 last:pb-0">
                  <span aria-hidden="true" className="absolute -left-[1.7rem] top-2 size-3 rounded-full border-2 border-primary bg-background" />
                  <p className="font-bold text-ink">{item.degree}</p>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{item.institution}</p>
                </li>
              ))}
            </ol>
            <article className="mt-8 rounded-2xl bg-soft-surface p-5 sm:p-6">
              <h3 className="mb-2 font-serif text-xl font-bold text-ink">{siteConfig.sections.career}</h3>
              <p className="leading-relaxed text-muted-foreground">{siteConfig.career}</p>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}
