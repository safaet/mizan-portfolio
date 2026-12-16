import { MapPin, Phone, Share2, UserRound } from "lucide-react"
import { siteConfig } from "@/lib/site-config"

function FacebookCard({ label, href, profile = false }: { label: string; href: string; profile?: boolean }) {
  const handle = new URL(href).pathname.split("/").filter(Boolean).join("/")
  const Icon = profile ? UserRound : Share2

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="group flex min-h-28 items-start gap-4 rounded-2xl border border-primary-foreground/20 bg-primary-foreground/5 p-5 transition-colors hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-highlight text-ink"><Icon aria-hidden="true" className="size-5" /></span>
      <span className="min-w-0">
        <span className="block font-semibold text-primary-foreground">{label}</span>
        <span className="mt-1 block break-all text-sm leading-relaxed text-primary-foreground/75">facebook.com/{handle}</span>
      </span>
    </a>
  )
}

export function Contact() {
  const phoneNumber: string = siteConfig.contact.phone
  const phoneHref = phoneNumber ? `tel:${phoneNumber.replace(/[^+\\d]/g, "")}` : ""

  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-ink text-primary-foreground">
      <div className="site-container section-padding">
        <h2 id="contact-title" className="section-title text-primary-foreground">{siteConfig.sections.contact}</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FacebookCard label={siteConfig.ui.facebookPage} href={siteConfig.contact.facebookPage} />
          <FacebookCard label={siteConfig.ui.facebookProfile} href={siteConfig.contact.facebookProfile} profile />
          {phoneHref && (
            <a href={phoneHref} className="flex min-h-28 items-center gap-4 rounded-2xl border border-primary-foreground/20 bg-primary-foreground/5 p-5 transition-colors hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-highlight text-ink"><Phone aria-hidden="true" className="size-5" /></span>
              <span><span className="block font-semibold">{siteConfig.ui.contactPhone}</span><span className="mt-1 block break-all text-sm text-primary-foreground/75">{siteConfig.contact.phone}</span></span>
            </a>
          )}
          {siteConfig.contact.office && (
            <article className="flex min-h-28 items-center gap-4 rounded-2xl border border-primary-foreground/20 bg-primary-foreground/5 p-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-highlight text-ink"><MapPin aria-hidden="true" className="size-5" /></span>
              <span><span className="block font-semibold">{siteConfig.ui.contactOffice}</span><span className="mt-1 block leading-relaxed text-primary-foreground/75">{siteConfig.contact.office}</span></span>
            </article>
          )}
        </div>
      </div>
    </section>
  )
}
