"use client"

import Image from "next/image"
import { useLayoutEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { cloudinaryProfileImageUrl } from "@/lib/cloudinary"
import type { Testimonial } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"

function TestimonialCard({ item }: { item: Testimonial }) {
  const pRef = useRef<HTMLParagraphElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [showToggle, setShowToggle] = useState(false)

  useLayoutEffect(() => {
    const el = pRef.current
    if (!el || expanded) return
    setShowToggle(el.scrollHeight > el.clientHeight + 2)
  }, [item.quote, expanded])

  const avatarUrl = cloudinaryProfileImageUrl(item.authorAvatarPublicId || null, 160)
  const initial = item.authorName.trim().charAt(0).toUpperCase() || "?"

  return (
    <article className="flex h-full min-h-[280px] flex-col rounded-2xl border border-neutral-200 bg-background p-6 shadow-none dark:border-neutral-700 dark:bg-card">
      <div className="flex min-h-0 flex-1 flex-col">
        <p
          ref={pRef}
          className={cn(
            "text-sm italic leading-relaxed text-muted-foreground sm:text-base",
            !expanded && "line-clamp-6",
          )}
        >
          {item.quote}
        </p>
        {showToggle ? (
          <Button
            type="button"
            variant="link"
            className="mt-3 h-auto justify-start p-0 text-sm font-medium text-primary not-italic"
            onClick={() => setExpanded((e) => !e)}
          >
            {expanded ? "Show less" : "Read more"}
          </Button>
        ) : null}
      </div>

      <footer className="mt-8 flex items-center gap-3 border-t-0 pt-1">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-muted dark:border-neutral-600">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={`${item.authorName} — portrait`}
              width={112}
              height={112}
              className="size-full object-cover"
              sizes="56px"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-sm font-semibold text-muted-foreground">
              {initial}
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-foreground">{item.authorName}</p>
          {item.authorTitle.trim() ? (
            <p className="mt-0.5 text-sm text-muted-foreground">{item.authorTitle}</p>
          ) : null}
        </div>
      </footer>
    </article>
  )
}

type Props = {
  testimonials: Testimonial[]
  title: string
  description: string
}

export function TestimonialsSection({ testimonials, title, description }: Props) {
  if (!testimonials.length) return null

  return (
    <section className="border-y border-border/80 bg-muted/10" aria-label={title}>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <header className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
          {description.trim() ? (
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">{description}</p>
          ) : null}
        </header>

        <div className="mt-10 grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item) => (
            <TestimonialCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  )
}
