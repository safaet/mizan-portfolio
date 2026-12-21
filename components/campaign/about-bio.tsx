"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"

const VISIBLE_ON_MOBILE = 2

/**
 * The bio runs to four dense paragraphs. On a phone that is a wall of text, so
 * everything past the first two collapses behind a control; on desktop there is
 * room for all of it and no control is shown.
 */
export function AboutBio({ paragraphs }: { paragraphs: string[] }) {
  const [expanded, setExpanded] = useState(false)
  const needsToggle = paragraphs.length > VISIBLE_ON_MOBILE

  return (
    <div>
      <div id="about-bio" className="flex flex-col gap-3.5 text-[0.96875rem] leading-[1.95] text-foreground/80 md:text-lg">
        {paragraphs.map((paragraph, index) => (
          <p
            key={paragraph}
            className={index < VISIBLE_ON_MOBILE || expanded ? "" : "hidden md:block"}
          >
            {paragraph}
          </p>
        ))}
      </div>

      {needsToggle && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls="about-bio"
          className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-[0.625rem] border border-input font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
        >
          {expanded ? "সংক্ষিপ্ত করুন" : "আরও পড়ুন"}
          <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
        </button>
      )}
    </div>
  )
}
