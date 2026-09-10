import type { MetadataRoute } from "next"
import { getBlogPosts, getProjects, getSiteAndNav } from "@/lib/portfolio/queries"
import { resolveCanonical, siteOrigin } from "@/lib/page-metadata"
import { readSeo, STATIC_SEO_PATHS } from "@/lib/seo-fields"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin()
  if (!origin) return []

  const [{ site }, projects, posts] = await Promise.all([getSiteAndNav(), getProjects(), getBlogPosts()])

  const entries: MetadataRoute.Sitemap = []
  const add = (path: string, priority: number, lastModifiedFallback?: string) => {
    const seo = readSeo(site.homePage.seoPages[path])
    if (seo.noindex) return
    const url = resolveCanonical(path, seo, origin)
    if (!url) return
    entries.push({
      url,
      lastModified: seo.updatedAt || seo.publishedAt || lastModifiedFallback || undefined,
      changeFrequency: path === "/" ? "weekly" : "monthly",
      priority,
    })
  }

  for (const path of STATIC_SEO_PATHS) add(path, path === "/" ? 1 : 0.8)
  for (const project of projects) add(`/projects/${project.slug}`, 0.6)
  for (const post of posts) add(`/blog/${post.slug}`, 0.6, post.date)

  return entries
}
