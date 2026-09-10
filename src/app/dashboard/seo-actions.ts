"use server"

import { revalidatePath } from "next/cache"
import { isDashboardAdmin } from "@/lib/auth/dashboard"
import { updateSeoStore } from "@/lib/seo-store"
import { readSeo, validateSeo, STATIC_SEO_PATHS } from "@/lib/seo-fields"
import { getProjects, getBlogPosts } from "@/lib/portfolio/queries"

export async function saveSeoAction(path: string, form: FormData): Promise<{ error?: string; success?: boolean }> {
  if (!(await isDashboardAdmin())) return { error: "Unauthorized." }
  const [projects, posts] = await Promise.all([getProjects(), getBlogPosts()])
  const allowed: string[] = [...STATIC_SEO_PATHS, ...projects.map((p) => `/projects/${p.slug}`), ...posts.map((p) => `/blog/${p.slug}`)]
  if (!allowed.includes(path)) return { error: "Page not found." }
  const seo = readSeo(Object.fromEntries(form.entries()))
  seo.noindex = form.get("noindex") === "on"
  seo.slug = seo.slug.trim() || path
  seo.updatedAt = new Date().toISOString()
  if (seo.publishedAt) seo.publishedAt = new Date(seo.publishedAt).toISOString()
  const issue = validateSeo(seo)
  if (issue) return { error: issue }
  // Home/About can have custom root aliases. Content slugs are edited in their content forms.
  if (path !== "/" && path !== "/about" && seo.slug !== path) return { error: "Change this slug in the project/post content editor first, then save SEO for the new URL." }
  if (!/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(seo.slug) && (path === "/" || path === "/about")) return { error: "Use a root path such as /about-me (lowercase letters, numbers and hyphens)." }
  if (seo.slug !== path && allowed.includes(seo.slug)) return { error: "That path belongs to another page." }
  if (seo.slug !== path && ["/api", "/dashboard", "/contact", "/favicon.ico", "/robots.txt", "/sitemap.xml"].includes(seo.slug)) return { error: "That path is reserved." }
  try {
    await updateSeoStore((home) => {
      if (Object.entries(home.seoPages).some(([key, value]) => key !== path && value.slug === seo.slug)) throw new Error("Another page already uses that slug.")
      home.seoPages[path] = seo
    })
  } catch (error) { return { error: error instanceof Error ? error.message : "Unable to save SEO." } }
  revalidatePath("/", "layout")
  revalidatePath("/dashboard/seo")
  return { success: true }
}
