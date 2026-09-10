import type { Metadata } from "next"
import { getSiteAndNav } from "@/lib/portfolio/queries"
import { readSeo, validHttps, type SeoFields } from "@/lib/seo-fields"
import { cloudinaryFeaturedImageUrl, normalizeCloudinaryPublicId } from "@/lib/cloudinary"

export function siteOrigin(): string | undefined {
  const raw = process.env.SITE_URL?.trim()
  if (raw && validHttps(raw)) return new URL(raw).origin
  return process.env.NODE_ENV === "development" ? "http://localhost:3000" : undefined
}

/** Canonical URL for a page: explicit override, else its (possibly custom) slug resolved against the site origin. */
export function resolveCanonical(path: string, seo: SeoFields, origin: string | undefined): string | undefined {
  return seo.canonicalUrl || (origin ? new URL(seo.slug || path, origin).href : undefined)
}

export async function pageMetadata(path: string, fallback: {
  title: string; description: string; image?: string; publishedAt?: string; article?: boolean
}): Promise<Metadata> {
  const { site } = await getSiteAndNav()
  const seo = readSeo(site.homePage.seoPages[path])
  const title = seo.title.trim() || fallback.title || site.name
  const description = seo.description.trim() || seo.summary.trim() || fallback.description || site.description
  const origin = siteOrigin()
  const canonical = resolveCanonical(path, seo, origin)
  const image = seo.ogImage || cloudinaryFeaturedImageUrl(fallback.image || site.avatarPublicId, "hero") || undefined
  const alt = seo.ogImageAlt || site.homePage.imageAlts[normalizeCloudinaryPublicId(fallback.image)] || title
  const images = image ? [{ url: image, alt }] : undefined
  const publishedTime = seo.publishedAt || fallback.publishedAt || undefined
  const modifiedTime = seo.updatedAt || publishedTime
  return {
    title: { absolute: title }, description,
    ...(origin ? { metadataBase: new URL(origin) } : {}),
    ...(canonical ? { alternates: { canonical } } : {}),
    robots: { index: !seo.noindex, follow: true },
    openGraph: {
      title: seo.ogTitle || title, description: seo.ogDescription || description,
      siteName: site.name, ...(canonical ? { url: canonical } : {}), ...(images ? { images } : {}),
      ...(fallback.article ? { type: "article", publishedTime, modifiedTime, authors: [site.name] } : { type: "website" }),
    },
    twitter: { card: seo.twitterCardType, title: seo.ogTitle || title, description: seo.ogDescription || description, ...(images ? { images } : {}) },
    ...(!fallback.article && (publishedTime || modifiedTime) ? { other: {
      ...(publishedTime ? { "datePublished": publishedTime } : {}), ...(modifiedTime ? { "dateModified": modifiedTime } : {}),
    } } : {}),
  }
}
