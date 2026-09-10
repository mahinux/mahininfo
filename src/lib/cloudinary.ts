/** Parse cloud name from `cloudinary://API_KEY:SECRET@CLOUD_NAME` (same shape as upload env). */
function cloudNameFromCloudinaryUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed.startsWith("cloudinary://")) return null
  const withoutProto = trimmed.slice("cloudinary://".length)
  const atIdx = withoutProto.lastIndexOf("@")
  if (atIdx === -1) return null
  const cloud_name = withoutProto.slice(atIdx + 1).split("/")[0]?.trim() ?? ""
  return cloud_name || null
}

/**
 * Cloud name = segment in `https://res.cloudinary.com/<cloud>/...`
 * Uses `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` in the browser; on the server also falls back to
 * `CLOUDINARY_CLOUD_NAME` or `CLOUDINARY_URL` so delivery URLs work when only upload env is set.
 */
export function getCloudinaryCloudName(): string {
  return (
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    cloudNameFromCloudinaryUrl(process.env.CLOUDINARY_URL ?? "") ||
    ""
  )
}

/**
 * Accepts a Cloudinary `public_id` (e.g. `portfolio/blog/abc`) or a full delivery URL and returns
 * the public_id path. Helps when the dashboard stores a copied browser URL instead of the id.
 */
/** Value stored in DB / forms: keep delivery URLs as-is; normalize plain ids or pasted URLs into public_id path. */
export function persistFeaturedImageReference(raw: string): string {
  const t = raw.trim()
  if (!t) return ""
  if (/^https?:\/\/res\.cloudinary\.com\//i.test(t)) {
    return t.startsWith("http://") ? t.replace(/^http:/i, "https:") : t
  }
  return normalizeCloudinaryPublicId(t)
}

export function normalizeCloudinaryPublicId(input: string | null | undefined): string {
  const raw = input?.trim() ?? ""
  if (!raw) return ""
  try {
    if (raw.includes("res.cloudinary.com")) {
      const href = raw.startsWith("http") ? raw : `https://${raw}`
      const u = new URL(href)
      const parts = u.pathname.split("/").filter(Boolean)
      const uploadIdx = parts.indexOf("upload")
      if (uploadIdx === -1) return raw.replace(/^\/+/, "")
      let rest = parts.slice(uploadIdx + 1)
      if (rest.length && rest[0].includes(",")) rest = rest.slice(1)
      if (rest.length && /^v\d+$/i.test(rest[0])) rest = rest.slice(1)
      return rest.map((s) => decodeURIComponent(s)).join("/")
    }
  } catch {
    /* treat as plain public_id */
  }
  return raw.replace(/^\/+/, "")
}

function encodePublicIdSegments(publicId: string): string {
  return publicId
    .trim()
    .replace(/^\/+/, "")
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/")
}

function resolvedPublicId(publicId: string | null | undefined): string {
  return normalizeCloudinaryPublicId(publicId)
}

/**
 * Delivery URL for a profile image (square crop, face gravity, auto format/quality).
 * @param publicId Cloudinary public_id (e.g. `portfolio/hero` or `folder/name`)
 */
export function cloudinaryProfileImageUrl(
  publicId: string | null | undefined,
  size = 560,
  /** When set (e.g. dashboard preview), builds URLs without server-only Cloudinary env. */
  cloudNameOverride?: string,
): string | null {
  const raw = publicId?.trim() ?? ""
  if (/^https?:\/\/res\.cloudinary\.com\//i.test(raw)) {
    return raw.replace(/^http:/i, "https:")
  }
  const cloud = cloudNameOverride?.trim() || getCloudinaryCloudName()
  const id = resolvedPublicId(publicId)
  if (!cloud || !id) return null

  const safeId = encodePublicIdSegments(id)
  const transforms = `c_fill,g_face,w_${size},h_${size},q_auto,f_auto`

  return `https://res.cloudinary.com/${cloud}/image/upload/${transforms}/${safeId}`
}

/** Resume / About headshot or resume preview image. */
export function cloudinaryResumePhotoUrl(
  publicId: string | null | undefined,
  width = 400
): string | null {
  const raw = typeof publicId === "string" ? publicId.trim() : ""
  if (!raw) return null

  if (/^https?:\/\/res\.cloudinary\.com\//i.test(raw)) {
    return raw.startsWith("http://") ? raw.replace(/^http:/i, "https:") : raw
  }

  const cloud = getCloudinaryCloudName()
  const id = resolvedPublicId(raw)
  if (!cloud || !id) return null

  const safeId = encodePublicIdSegments(id)
  const transforms = `c_limit,w_${width},q_auto,f_auto`
  return `https://res.cloudinary.com/${cloud}/image/upload/${transforms}/${safeId}`
}

/** Header logo: bounded height, preserves aspect ratio (delivery URL). */
export function cloudinaryLogoUrl(
  publicId: string | null | undefined,
  heightPx = 40
): string | null {
  const raw = typeof publicId === "string" ? publicId.trim() : ""
  if (!raw) return null

  if (/^https?:\/\/res\.cloudinary\.com\//i.test(raw)) {
    return raw.startsWith("http://") ? raw.replace(/^http:/i, "https:") : raw
  }

  const cloud = getCloudinaryCloudName()
  const id = resolvedPublicId(raw)
  if (!cloud || !id) return null

  const safeId = encodePublicIdSegments(id)
  const transforms = `c_limit,h_${heightPx * 2},q_auto,f_auto`
  return `https://res.cloudinary.com/${cloud}/image/upload/${transforms}/${safeId}`
}

/** Landscape crop for project/blog featured images (delivery URL). */
export function cloudinaryFeaturedImageUrl(
  publicId: string | null | undefined,
  variant: "card" | "hero" = "card",
  options?: { cloudName?: string }
): string | null {
  const raw = typeof publicId === "string" ? publicId.trim() : ""
  if (!raw) return null

  // Already a delivery URL (e.g. secure_url) — show without requiring CLOUDINARY_* env on the server.
  if (/^https?:\/\/res\.cloudinary\.com\//i.test(raw)) {
    return raw.startsWith("http://") ? raw.replace(/^http:/i, "https:") : raw
  }

  const cloud = options?.cloudName?.trim() || getCloudinaryCloudName()
  const id = resolvedPublicId(raw)
  if (!cloud || !id) return null

  const safeId = encodePublicIdSegments(id)
  const transforms =
    variant === "hero"
      ? "c_fill,g_auto,w_1600,h_840,q_auto,f_auto"
      : "c_fill,g_auto,w_960,h_540,q_auto,f_auto"

  return `https://res.cloudinary.com/${cloud}/image/upload/${transforms}/${safeId}`
}

/** Wide inline image for article body (preserves aspect ratio). */
export function cloudinaryBodyImageUrl(publicId: string | null | undefined): string | null {
  const raw = typeof publicId === "string" ? publicId.trim() : ""
  if (!raw) return null

  if (/^https?:\/\/res\.cloudinary\.com\//i.test(raw)) {
    return raw.startsWith("http://") ? raw.replace(/^http:/i, "https:") : raw
  }

  const cloud = getCloudinaryCloudName()
  const id = resolvedPublicId(raw)
  if (!cloud || !id) return null

  const safeId = encodePublicIdSegments(id)
  const transforms = "c_limit,w_1200,q_auto,f_auto"
  return `https://res.cloudinary.com/${cloud}/image/upload/${transforms}/${safeId}`
}

/** Square favicon/app icon (delivery URL). */
export function cloudinaryFaviconUrl(
  publicId: string | null | undefined,
  size = 64
): string | null {
  const raw = typeof publicId === "string" ? publicId.trim() : ""
  if (!raw) return null

  if (/^https?:\/\/res\.cloudinary\.com\//i.test(raw)) {
    return raw.startsWith("http://") ? raw.replace(/^http:/i, "https:") : raw
  }

  const cloud = getCloudinaryCloudName()
  const id = resolvedPublicId(raw)
  if (!cloud || !id) return null

  const safeId = encodePublicIdSegments(id)
  const transforms = `c_fill,g_auto,w_${size},h_${size},q_auto,f_auto`
  return `https://res.cloudinary.com/${cloud}/image/upload/${transforms}/${safeId}`
}

/** Resolve hero image: DB public_id, then env default. */
export function resolveHeroProfilePublicId(sitePublicId?: string | null): string | null {
  const fromDb = sitePublicId?.trim()
  if (fromDb) return fromDb

  const fromEnv = process.env.NEXT_PUBLIC_CLOUDINARY_PROFILE_PUBLIC_ID?.trim()
  return fromEnv || null
}
