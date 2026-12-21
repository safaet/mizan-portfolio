import { MessageCircle, Phone, UserPlus } from "lucide-react"
import type { SiteConfig } from "@/lib/cms"

/**
 * The three things a voter actually does, pinned within thumb reach.
 * Phones are the overwhelming majority of traffic for this site.
 */
export function MobileActionBar({ siteConfig }: { siteConfig: SiteConfig }) {
  const phoneDigits = siteConfig.contact.phone.replace(/[^+\d]/g, "")
  const phoneHref = phoneDigits.replace(/\D/g, "").length >= 7 ? `tel:${phoneDigits}` : "#contact"
  const whatsappHref = siteConfig.whatsappNumber ? `https://wa.me/${siteConfig.whatsappNumber}` : "#volunteer"
  const itemClass =
    "flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-[0.625rem] text-[0.78125rem] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight"

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-highlight/40 bg-ink px-3.5 pb-3.5 pt-2.5 shadow-[0_-8px_24px_rgba(7,28,22,0.3)] lg:hidden">
      <nav aria-label="দ্রুত যোগাযোগ" className="grid grid-cols-3 gap-2.5">
        <a href={phoneHref} className={`${itemClass} border border-white/15 bg-white/8 text-white`}>
          <Phone aria-hidden="true" className="size-[19px] text-highlight-soft" strokeWidth={1.8} />
          ফোন
        </a>
        <a
          href={whatsappHref}
          {...(whatsappHref.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={`${itemClass} border border-white/15 bg-white/8 text-white`}
        >
          <MessageCircle aria-hidden="true" className="size-[19px] text-highlight-soft" strokeWidth={1.8} />
          হোয়াটসঅ্যাপ
        </a>
        <a href="#volunteer" className={`${itemClass} bg-highlight font-bold text-ink`}>
          <UserPlus aria-hidden="true" className="size-[19px]" strokeWidth={1.8} />
          স্বেচ্ছাসেবক
        </a>
      </nav>
    </div>
  )
}
