import Image from "next/image"

import { cloudinaryProfileImageUrl } from "@/lib/cloudinary"

type Props = {
  name: string
  /** Cloudinary public_id (folders ok), or omit / empty for initials placeholder */
  publicId?: string | null
}

export function HeroProfileAvatar({ name, publicId }: Props) {
  const src = cloudinaryProfileImageUrl(publicId ?? null)
  const initial = name.trim().charAt(0).toUpperCase() || "?"

  return (
    <div className="relative mx-auto w-[min(260px,70vw)] shrink-0 sm:w-[min(300px,36vw)]">
      <div className="hero-avatar-glow pointer-events-none absolute inset-[-12%] rounded-full blur-2xl" aria-hidden />
      <div className="hero-avatar-spin rounded-full p-[3px] shadow-xl shadow-primary/10">
        <div className="hero-avatar-counter relative aspect-square w-full overflow-hidden rounded-full border-[3px] border-background bg-muted ring-1 ring-border/70">
          {src ? (
            <Image
              src={src}
              alt={`${name} portrait`}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 70vw, 300px"
              priority
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-muted/60 text-5xl font-semibold text-muted-foreground sm:text-6xl"
              aria-hidden
            >
              {initial}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
