/** Static routes with editable per-page SEO in the dashboard. */
export const STATIC_SEO_PATHS = ["/", "/about", "/projects", "/blog", "/contact"] as const

export type SeoFields = {
  title: string
  description: string
  slug: string
  canonicalUrl: string
  ogImage: string
  ogImageAlt: string
  ogTitle: string
  ogDescription: string
  twitterCardType: "summary" | "summary_large_image"
  noindex: boolean
  publishedAt: string
  updatedAt: string
  summary: string
}

export function readSeo(value: unknown): SeoFields {
  const raw = value && typeof value === "object" ? value as Record<string, unknown> : {}
  const str = (key: string) => typeof raw[key] === "string" ? raw[key] as string : ""
  return {
    title: str("title"), description: str("description"), slug: str("slug"), canonicalUrl: str("canonicalUrl"),
    ogImage: str("ogImage"), ogImageAlt: str("ogImageAlt"), ogTitle: str("ogTitle"), ogDescription: str("ogDescription"),
    twitterCardType: raw.twitterCardType === "summary" ? "summary" : "summary_large_image",
    noindex: raw.noindex === true, publishedAt: str("publishedAt"), updatedAt: str("updatedAt"), summary: str("summary"),
  }
}

export function readSeoPages(value: unknown): Record<string, SeoFields> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {}
  return Object.fromEntries(Object.entries(value).filter(([key]) => key.startsWith("/")).map(([key, entry]) => [key, readSeo(entry)]))
}

export function readStringMap(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {}
  return Object.fromEntries(Object.entries(value).filter((pair): pair is [string, string] => typeof pair[1] === "string"))
}

export function seoWords(value: string): number { return value.trim().split(/\s+/).filter(Boolean).length }

export function validHttps(value: string): boolean {
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password } catch { return false }
}

export function validateSeo(fields: SeoFields): string | null {
  if (fields.canonicalUrl && !validHttps(fields.canonicalUrl)) return "Canonical URL must be an absolute HTTPS URL."
  if (fields.ogImage && !validHttps(fields.ogImage)) return "OG image must be an absolute HTTPS image URL."
  if (fields.ogImage && !fields.ogImageAlt.trim()) return "Alt text is required for the OG image."
  if (!fields.summary.trim()) return "A plain-text summary is required."
  if (/<[^>]+>/.test(fields.summary)) return "Summary must be plain text, without HTML."
  for (const date of [fields.publishedAt, fields.updatedAt]) {
    if (date && !Number.isFinite(Date.parse(date))) return "Enter a valid publication date."
  }
  return null
}
