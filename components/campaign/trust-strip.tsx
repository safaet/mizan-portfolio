import type { SiteConfig } from "@/lib/cms"

export function TrustStrip({ siteConfig }: { siteConfig: SiteConfig }) {
  if (siteConfig.highlights.length === 0) return null

  return (
    <section aria-label="এক নজরে প্রার্থী" className="border-t border-highlight/25 bg-ink text-white">
      <div className="site-container grid grid-cols-2 gap-x-3 gap-y-4 py-5 sm:gap-x-6 lg:grid-cols-4 lg:gap-0 lg:py-0">
        {siteConfig.highlights.map((item, index) => (
          <div
            key={item.value}
            className={`${index % 2 === 1 ? "border-s border-white/15 ps-3 sm:ps-6" : ""} lg:border-s-0 lg:px-6.5 lg:py-[30px] ${
              index > 0 ? "lg:border-s lg:border-white/12" : ""
            } ${index === 0 ? "lg:ps-0" : ""} ${index === siteConfig.highlights.length - 1 ? "lg:pe-0" : ""}`}
          >
            <p className="m-0 font-serif text-[1.375rem] font-extrabold leading-tight text-highlight-soft lg:text-[2rem]">
              {item.value}
            </p>
            <p className="mt-1 text-[0.78125rem] leading-snug text-primary-tint/75 lg:text-[0.9375rem]">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
