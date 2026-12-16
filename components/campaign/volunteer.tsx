import type { SiteConfig } from "@/lib/cms"
import { VolunteerForm } from "@/components/campaign/volunteer-form"

export function Volunteer({ siteConfig }: { siteConfig: SiteConfig }) {
  return (
    <section id="volunteer" className="scroll-mt-16 bg-background">
      <div className="site-container grid gap-8 py-14 md:grid-cols-[240px_1fr] md:gap-12 md:py-20">
        <div><h2 className="section-title mb-3">{siteConfig.sectionTitles.volunteer}</h2><p className="text-sm leading-relaxed text-muted-foreground">{siteConfig.volunteerIntro}</p></div>
        <VolunteerForm whatsappNumber={siteConfig.whatsappNumber} wards={siteConfig.wards} />
      </div>
    </section>
  )
}
