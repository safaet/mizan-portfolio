import { UserPlus } from "lucide-react"
import type { SiteConfig } from "@/lib/cms"
import { VolunteerForm } from "@/components/campaign/volunteer-form"

export function Volunteer({ siteConfig }: { siteConfig: SiteConfig }) {
  return (
    <section id="volunteer" className="border-t border-border-strong bg-soft-surface">
      <div className="site-container flex flex-col gap-8 py-12 md:flex-row md:items-start md:gap-12 md:py-[88px]">
        <div className="md:flex-[1_1_20rem] md:max-w-[23.75rem]">
          <span className="mb-5 inline-flex size-13 items-center justify-center rounded-[0.8125rem] bg-primary">
            <UserPlus aria-hidden="true" className="size-6.5 text-highlight-soft" strokeWidth={1.7} />
          </span>
          <p className="eyebrow mb-3 text-highlight-deep">প্রচারণা</p>
          <h2 className="section-title text-primary">{siteConfig.sectionTitles.volunteer}</h2>
          <p className="mt-4 text-[0.90625rem] leading-[1.85] text-muted-foreground md:text-base">
            {siteConfig.volunteerIntro}
          </p>
        </div>

        <div className="md:min-w-0 md:flex-[999_1_31.25rem]">
          <VolunteerForm whatsappNumber={siteConfig.whatsappNumber} wards={siteConfig.wards} />
        </div>
      </div>
    </section>
  )
}
