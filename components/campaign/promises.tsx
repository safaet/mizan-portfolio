"use client"

import { useState } from "react"
import { Briefcase, Construction, FileSearch, GraduationCap, HandCoins, HandHeart, Handshake, HeartPulse, Plane, Scale, ShieldCheck, Siren, Tractor, Users, type LucideIcon } from "lucide-react"
import { siteConfig, toBanglaDigits, type VisionIcon } from "@/lib/site-config"

const icons: Record<VisionIcon, LucideIcon> = { ShieldCheck, Construction, Siren, Scale, HandCoins, Briefcase, HeartPulse, Users, Handshake, GraduationCap, Plane, FileSearch, Tractor, HandHeart }

function VisionCard({ item, index }: { item: (typeof siteConfig.vision)[number]; index: number }) {
  const [expanded, setExpanded] = useState(false)
  const Icon = icons[item.icon]
  const canExpand = item.body.length > 190

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <span className="inline-flex size-10 items-center justify-center rounded-full bg-highlight/35 font-serif font-bold text-ink">{toBanglaDigits(String(index + 1))}</span>
        <Icon aria-hidden="true" className="size-6 text-primary" />
      </div>
      <h3 className="mb-2 font-serif text-lg font-bold leading-relaxed text-ink">{item.title}</h3>
      <p className={`leading-relaxed text-muted-foreground ${canExpand && !expanded ? "line-clamp-4" : ""}`}>{item.body}</p>
      {canExpand && (
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)} className="mt-auto self-start pt-3 font-semibold text-primary underline decoration-highlight decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          {expanded ? siteConfig.ui.readLess : siteConfig.ui.readMore}
        </button>
      )}
    </article>
  )
}

export function Vision() {
  return (
    <section id="vision" aria-labelledby="vision-title" className="bg-soft-surface">
      <div className="site-container section-padding">
        <h2 id="vision-title" className="section-title">{siteConfig.sections.vision}</h2>
        <p className="mb-8 mt-4 text-lg leading-relaxed text-muted-foreground">{siteConfig.sections.visionIntro}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {siteConfig.vision.map((item, index) => <VisionCard key={item.title} item={item} index={index} />)}
        </div>
      </div>
    </section>
  )
}
