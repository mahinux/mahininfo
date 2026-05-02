import type { Metadata } from "next"

import { cloudinaryFeaturedImageUrl } from "@/lib/cloudinary"

/** OG image array for Next metadata; prefers primary Cloudinary id, then fallback. */
export function ogImagesFromPublicIds(
  primary: string | null | undefined,
  fallback?: string | null | undefined,
): NonNullable<NonNullable<Metadata["openGraph"]>["images"]> | undefined {
  const u =
    cloudinaryFeaturedImageUrl(primary, "hero") ??
    cloudinaryFeaturedImageUrl(fallback, "hero")
  if (!u) return undefined
  return [{ url: u, width: 1600, height: 840 }]
}
