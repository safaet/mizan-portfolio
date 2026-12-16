import { siteConfig } from "@/lib/site-config"

export function CampaignFooter() {
  return (
    <footer className="bg-background">
      <div className="site-container pb-8">
        <p className="rounded-xl border-2 border-highlight px-4 py-4 text-center font-semibold leading-relaxed text-ink">{siteConfig.campaignBy}</p>
        <p className="mt-4 text-center text-sm leading-relaxed text-muted-foreground">{siteConfig.name} · {siteConfig.position} · {siteConfig.union}</p>
      </div>
    </footer>
  )
}
