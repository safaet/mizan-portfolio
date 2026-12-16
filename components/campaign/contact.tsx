import { MapPin, Phone, Share2 } from "lucide-react"
import { siteConfig } from "@/lib/site-config"

const phoneHref = siteConfig.contact.phone.startsWith("[")
  ? undefined
  : `tel:${siteConfig.contact.phone.replace(/[^+\d]/g, "")}`
const facebookHref = siteConfig.contact.facebook.startsWith("http")
  ? siteConfig.contact.facebook
  : undefined

export function Contact() {
  const { contact } = siteConfig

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
            <p className="mb-1 text-sm text-white/65">ফেসবুক পেজ</p>
            {facebookHref ? (
              <a href={facebookHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-highlight">
                <Share2 aria-hidden="true" className="size-4" />
                {contact.facebook}
              </a>
            ) : (
              <p className="font-semibold">{contact.facebook}</p>
            )}
          </div>
          <div>
            <p className="mb-1 text-sm text-white/65">নির্বাচনী কার্যালয়</p>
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
