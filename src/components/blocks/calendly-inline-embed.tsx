"use client"

import { useEffect, useMemo, useState } from "react"

import { cn } from "@/lib/utils"

/** Booking page (matches Calendly “Add to website” inline target). */
const CALENDLY_PAGE = "https://calendly.com/mahintekx/30min" as const

type CalendlyInlineEmbedProps = {
  className?: string
}

/**
 * Inline scheduler via Calendly’s **iframe** embed (no `widget.js` / `data-processed`
 * host). Avoids React reusing a single DOM node that Calendly marks processed but
 * leaves empty after Strict Mode or navigation.
 */
export function CalendlyInlineEmbed({ className }: CalendlyInlineEmbedProps) {
  const [embedDomain, setEmbedDomain] = useState<string | null>(null)

  useEffect(() => {
    setEmbedDomain(window.location.hostname)
  }, [])

  const iframeSrc = useMemo(() => {
    const params = new URLSearchParams({ embed_type: "Inline" })
    if (embedDomain) params.set("embed_domain", embedDomain)
    return `${CALENDLY_PAGE}?${params.toString()}`
  }, [embedDomain])

  return (
    <div
      className={cn(
        "mt-6 w-full min-w-0 sm:mt-8",
        "max-h-[min(700px,92dvh)] overflow-y-auto overflow-x-auto rounded-lg border border-[color:var(--border-subtle)] bg-[var(--surface)]/60 [-webkit-overflow-scrolling:touch] dark:bg-background/50",
        className,
      )}
    >
      <iframe
        title="Schedule a 30-minute meeting with Calendly"
        src={iframeSrc}
        className="mx-auto block min-h-[700px] w-full min-w-[320px] max-w-full border-0 bg-background"
        height={700}
        loading="lazy"
        allow="camera; microphone; fullscreen; payment"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <p className="mt-3 text-center text-sm text-muted-foreground">
        <a
          href={CALENDLY_PAGE}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 hover:text-foreground"
        >
          Open scheduler in a new tab
        </a>{" "}
        if the calendar does not load here.
      </p>
    </div>
  )
}
