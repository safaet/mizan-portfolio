import type { SiteConfig } from "@/lib/cms"
import { AboutBio } from "@/components/campaign/about-bio"

export function About({ siteConfig }: { siteConfig: SiteConfig }) {
  return (
    <section id="about" className="bg-background">
      <div className="site-container flex flex-col gap-10 py-12 md:flex-row md:items-start md:gap-16 md:py-[88px]">
        <div className="md:flex-[999_1_35rem] md:min-w-0">
          <p className="eyebrow mb-3 text-highlight-deep">পরিচিতি</p>
          <h2 className="section-title text-primary">{siteConfig.sectionTitles.about}</h2>
          <span className="mb-7 mt-5 block h-[3px] w-[3.5rem] bg-highlight md:w-[4.375rem]" />
          <AboutBio paragraphs={siteConfig.bio} />
        </div>

        <aside className="jaali rounded-[1.125rem] bg-primary p-6 text-white md:flex-[1_1_20.625rem] md:max-w-[25rem] md:p-8">
          <h3 className="mb-6 font-serif text-xl font-bold text-highlight-soft">এক নজরে</h3>
          <dl className="flex flex-col gap-5">
            {siteConfig.facts.map((fact) => (
              <div key={fact.label} className="border-s-2 border-highlight/60 ps-3.5 md:ps-4">
                <dt className="text-[0.78125rem] tracking-wide text-on-dark-muted">{fact.label}</dt>
                <dd className="mt-1 text-base font-semibold leading-relaxed md:text-[1.0625rem]">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  )
}
