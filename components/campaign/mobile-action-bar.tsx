import { Phone, Share2 } from "lucide-react"
import { siteConfig } from "@/lib/site-config"

const phoneNumber: string = siteConfig.contact.phone
const phoneHref = phoneNumber ? `tel:${phoneNumber.replace(/[^+\\d]/g, "")}` : ""

export function MobileActionBar() {
  return (
    <nav aria-label={siteConfig.ui.quickContact} className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 p-3 shadow-lg backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-lg gap-3">
        <a href={siteConfig.contact.facebookPage} target="_blank" rel="noopener noreferrer" className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-3 font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <Share2 aria-hidden="true" className="size-5" />
          {siteConfig.ui.facebookPage}
        </a>
        {phoneHref && <a href={phoneHref} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-primary px-3 font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><Phone aria-hidden="true" className="size-5" />{siteConfig.ui.contactPhone}</a>}
      </div>
    </nav>
  )
}
