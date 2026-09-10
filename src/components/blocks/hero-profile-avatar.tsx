import Image from "next/image"
import { cloudinaryProfileImageUrl } from "@/lib/cloudinary"

export function HeroProfileAvatar({ name, publicId }: { name: string; publicId?: string | null }) {
  const src = cloudinaryProfileImageUrl(publicId, 240)
  return (
    <div className="relative size-[100px] shrink-0 overflow-hidden rounded-full bg-muted">
      {src ? (
        <Image src={src} alt={`${name} portrait`} fill className="object-cover" sizes="100px" preload />
      ) : (
        <span className="flex h-full items-center justify-center text-3xl font-medium text-muted-foreground" aria-label={name}>
          {name.trim().charAt(0).toUpperCase() || "?"}
        </span>
      )}
    </div>
  )
}
