"use client"

import { useId, useState } from "react"
import { Minus, Plus } from "lucide-react"
import { PromiseIcon } from "@/components/campaign/promise-icon"
import type { SiteConfig } from "@/lib/cms"

const digits = ["১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯", "১০", "১১", "১২", "১৩", "১৪", "১৫", "১৬", "১৭", "১৮"]

export function PromiseAccordion({
  promises,
  className,
}: {
  promises: SiteConfig["promises"]
  className?: string
}) {
  const [openIndex, setOpenIndex] = useState(0)
  const baseId = useId()

  return (
    <div className={`flex flex-col gap-2.5 ${className ?? ""}`}>
      {promises.map((promise, index) => {
        const isOpen = openIndex === index
        const panelId = `${baseId}-panel-${index}`
        const buttonId = `${baseId}-button-${index}`

        return (
          <div
            key={promise.title}
            className={`overflow-hidden rounded-[0.875rem] border bg-surface transition-colors ${
              isOpen ? "border-highlight" : "border-border"
            }`}
          >
            <h3 className="m-0">
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
                className="flex min-h-16 w-full items-center gap-3 px-3.5 py-3 text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                <span
                  className={`inline-flex size-[2.625rem] shrink-0 items-center justify-center rounded-xl transition-colors ${
                    isOpen ? "bg-primary" : "bg-primary-tint"
                  }`}
                >
                  <PromiseIcon
                    name={promise.icon}
                    className={`size-[1.3125rem] ${isOpen ? "text-highlight-soft" : "text-primary"}`}
                  />
                </span>
                <span className="min-w-0 flex-1 font-serif text-base font-bold leading-snug text-foreground">
                  {promise.title}
                </span>
                {isOpen ? (
                  <Minus aria-hidden="true" className="size-5 shrink-0 text-highlight-deep" strokeWidth={2.4} />
                ) : (
                  <Plus aria-hidden="true" className="size-5 shrink-0 text-highlight-deep" strokeWidth={2.4} />
                )}
              </button>
            </h3>

            {isOpen && (
              <div id={panelId} role="region" aria-labelledby={buttonId} className="ps-[4.25rem] pb-4 pe-3.5">
                <span className="inline-block rounded-full bg-soft-surface px-2.5 py-1 text-xs font-bold text-highlight-deep">
                  দফা {digits[index] ?? index + 1}
                </span>
                <p className="mt-2 text-[0.90625rem] leading-[1.85] text-muted-foreground">{promise.body}</p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
