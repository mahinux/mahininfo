"use client"

import Image from "next/image"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"

import { cloudinaryLogoUrl } from "@/lib/cloudinary"
import type { ClientLogo } from "@/lib/portfolio/types"

type Props = {
  logos: ClientLogo[]
  title: string
  description: string
}

/** One marquee “cell” with a stable React key (ids repeat across the loop). */
type MarqueeItem = {
  key: string
  logo: ClientLogo
}

function buildMarqueeLoop(logos: ClientLogo[], cyclesInSegment: number): MarqueeItem[] {
  const c = Math.max(4, Math.min(48, cyclesInSegment))
  const segment: MarqueeItem[] = []
  for (let r = 0; r < c; r++) {
    logos.forEach((logo, idx) => {
      segment.push({ logo, key: `${logo.id}-r${r}-i${idx}` })
    })
  }
  return [
    ...segment,
    ...segment.map((item, i) => ({ logo: item.logo, key: `${item.key}-b${i}` })),
  ]
}

function LogoMark({ logo }: { logo: ClientLogo }) {
  const src = cloudinaryLogoUrl(logo.logoPublicId, 36)
  if (!src) {
    return (
      <div
        className="flex h-10 w-[7.5rem] shrink-0 items-center justify-center rounded-md border border-dashed border-border/80 bg-muted/40 text-center text-[10px] text-muted-foreground"
        aria-hidden
      >
        No logo
      </div>
    )
  }

  const href = logo.websiteUrl.trim()
  const img = (
    <Image
      src={src}
      alt={href ? "" : logo.companyName}
      width={120}
      height={40}
      className="max-h-10 w-auto max-w-[7.5rem] object-contain"
      sizes="120px"
      unoptimized
    />
  )

  const frame = (
    <span className="relative flex h-10 min-h-[44px] w-[7.5rem] min-w-[7.5rem] shrink-0 items-center justify-center rounded-md px-2 opacity-80 grayscale ring-offset-background transition-[opacity,filter,transform,box-shadow] duration-200 hover:opacity-100 hover:grayscale-0 active:scale-[1.06] active:opacity-100 active:grayscale-0 active:ring-2 active:ring-ring active:ring-offset-2">
      {img}
    </span>
  )

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="touch-manipulation shrink-0 rounded-md outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:bg-muted/50"
        aria-label={`${logo.companyName} (opens in a new tab)`}
      >
        {frame}
      </a>
    )
  }

  return (
    <span className="touch-manipulation shrink-0 rounded-md active:bg-muted/50" title={logo.companyName}>
      {frame}
    </span>
  )
}

export function ClientLogosMarquee({ logos, title, description }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const [cycles, setCycles] = useState(14)
  const [interactionPause, setInteractionPause] = useState(false)

  useEffect(() => {
    if (!interactionPause) return
    const end = () => setInteractionPause(false)
    window.addEventListener("pointerup", end, { passive: true })
    window.addEventListener("pointercancel", end)
    return () => {
      window.removeEventListener("pointerup", end)
      window.removeEventListener("pointercancel", end)
    }
  }, [interactionPause])

  useLayoutEffect(() => {
    if (!logos.length) return

    const measure = () => {
      requestAnimationFrame(() => {
        const cw = containerRef.current?.clientWidth ?? 0
        const ow = measureRef.current?.offsetWidth ?? 0
        if (!cw || !ow) return
        const need = Math.ceil((cw * 2.25) / ow)
        setCycles(Math.max(6, Math.min(40, need)))
      })
    }

    measure()
    requestAnimationFrame(() => measure())
    const ro = new ResizeObserver(() => measure())
    if (containerRef.current) ro.observe(containerRef.current)
    if (measureRef.current) ro.observe(measureRef.current)
    window.addEventListener("resize", measure)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [logos])

  const loop = useMemo(() => {
    if (!logos.length) return []
    return buildMarqueeLoop(logos, cycles)
  }, [logos, cycles])

  const halfLen = loop.length / 2
  /** Slow, readable scroll; scales slightly with how many tiles are in a loop half. */
  const durationSec = Math.max(110, Math.min(320, Math.ceil(halfLen) * 5.5))

  if (!logos.length) return null

  return (
    <section
      className="border-y border-border/80 bg-muted/15"
      aria-label={title}
    >
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-2 sm:px-6 sm:pt-14">
        <h2 className="font-heading text-center text-xl font-semibold tracking-tight sm:text-2xl">
          {title}
        </h2>
        {description.trim() ? (
          <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-muted-foreground sm:text-base">
            {description}
          </p>
        ) : null}
      </div>

      <div
        ref={containerRef}
        className="client-logos-marquee relative flex w-full touch-manipulation justify-center overflow-hidden py-8 sm:py-10"
        onPointerDown={() => setInteractionPause(true)}
      >
        <div
          ref={measureRef}
          className="pointer-events-none fixed top-0 -left-[10000px] z-0 flex w-max items-center gap-12 sm:gap-16 md:gap-20"
          aria-hidden
        >
          {logos.map((logo, idx) => (
            <LogoMark key={`measure-${logo.id}-${idx}`} logo={logo} />
          ))}
        </div>

        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-12 bg-gradient-to-r from-background to-transparent sm:w-20"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-12 bg-gradient-to-l from-background to-transparent sm:w-20"
          aria-hidden
        />

        <div
          className="client-logos-marquee-track flex w-max shrink-0 select-none items-center gap-12 sm:gap-16 md:gap-20"
          style={{
            animation: `client-logos-marquee ${durationSec}s linear infinite`,
            ...(interactionPause ? { animationPlayState: "paused" as const } : {}),
          }}
        >
          {loop.map((item) => (
            <LogoMark key={item.key} logo={item.logo} />
          ))}
        </div>
      </div>
    </section>
  )
}
