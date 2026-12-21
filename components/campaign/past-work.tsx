import type { SiteConfig } from "@/lib/cms"

export function PastWork({ siteConfig }: { siteConfig: SiteConfig }) {
  return (
    <section id="work" className="bg-background">
      <div className="site-container py-12 md:py-[88px]">
        <p className="eyebrow mb-3 text-highlight-deep">অভিজ্ঞতা</p>
        <h2 className="section-title mb-6 text-primary md:mb-11">{siteConfig.sectionTitles.work}</h2>

        <ol className="flex flex-col gap-4 border-s-2 border-border-strong ps-5.5 md:gap-7.5 md:ps-10">
          {siteConfig.pastWork.map((item, index) => (
            <li key={`${item.year}-${index}`} className="relative">
              <span
                aria-hidden="true"
                className="absolute -start-[1.9375rem] top-5.5 size-[0.9375rem] rounded-full border-[3px] border-background bg-highlight shadow-[0_0_0_1.5px_var(--highlight)] md:-start-[3.0625rem] md:size-[1.125rem] md:border-4"
              />
              <div className="flex flex-col gap-3 rounded-[0.875rem] border border-border bg-surface p-4.5 md:flex-row md:flex-wrap md:items-start md:gap-7 md:rounded-2xl md:p-7">
                <span className="w-fit rounded-full bg-primary-tint px-3.5 py-1.5 text-[0.8125rem] font-bold text-primary md:w-[11.875rem] md:shrink-0 md:px-4.5 md:py-2.25 md:text-center md:text-base">
                  {item.year}
                </span>
                <div className="md:min-w-0 md:flex-[999_1_26.25rem]">
                  <h3 className="mb-1.5 font-serif text-lg font-bold text-foreground md:mb-2 md:text-[1.375rem]">
                    {item.title}
                  </h3>
                  <p className="text-[0.90625rem] leading-[1.85] text-muted-foreground md:text-[1.0625rem]">{item.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
