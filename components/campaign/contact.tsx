import { MapPin, Phone, Share2 } from "lucide-react"
import type { SiteConfig } from "@/lib/cms"

export function Contact({ siteConfig }: { siteConfig: SiteConfig }) {
  const { contact } = siteConfig
  const phoneDigits = contact.phone.replace(/[^+\d]/g, "")
  const phoneHref = phoneDigits.replace(/\D/g, "").length >= 7 ? `tel:${phoneDigits}` : undefined

  return (
    <footer id="contact" className="bg-ink text-white">
      <div className="site-container py-12 md:py-14">
        <h2 className="mb-6 font-serif text-2xl font-bold">{siteConfig.sectionTitles.contact}</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="mb-1 inline-flex items-center gap-2 text-sm text-white/65"><Phone aria-hidden="true" className="size-4" />ফোন</p>
            {phoneHref ? (
              <a href={phoneHref} className="font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-highlight">{contact.phone}</a>
            ) : (
              <p className="font-semibold">{contact.phone}</p>
            )}
          </div>
          <div>
            <p className="mb-1 text-sm text-white/65">ফেসবুক</p>
            <div className="flex flex-col items-start gap-2">
              <a href={contact.facebookPage} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-highlight">
                <Share2 aria-hidden="true" className="size-4" />
                ফেসবুক পেজ
              </a>
              <a href={contact.facebookProfile} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-highlight">
                <Share2 aria-hidden="true" className="size-4" />
                ব্যক্তিগত প্রোফাইল
              </a>
            </div>
          </div>
          <div>
            <p className="mb-1 text-sm text-white/65">এলাকা</p>
            <p className="inline-flex items-start gap-2 font-semibold leading-relaxed">
              <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0 text-highlight" />
              {contact.office}
            </p>
          </div>
        </div>
        <div className="mt-8 border-t border-white/15 pt-5">
          <p className="m-0 text-sm text-white/65">{siteConfig.name} · {siteConfig.position} · {siteConfig.union}</p>
        </div>
      </div>
    </footer>
  )
}
