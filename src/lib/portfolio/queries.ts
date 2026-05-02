import { cache } from "react"

import {
  fallbackNav,
  fallbackPosts,
  fallbackProjects,
  fallbackSite,
  getPostBySlugFrom,
  getProjectBySlugFrom,
} from "@/content/portfolio"
import { sanitizeGoogleFontFamily } from "@/lib/google-fonts"
import { RESUME_PROFILE_ID, SITE_CONFIG_ID } from "@/lib/portfolio/constants"
import { mapResumeDbRowToPublic } from "@/lib/portfolio/resume-map"
import type { ResumePublic } from "@/lib/portfolio/resume-types"
import { fallbackResumeProfile } from "@/content/resume-fallback"
import { getSupabasePublishableKey } from "@/lib/supabase/env"
import { createClient } from "@/lib/supabase/server"
import { parseHomePageJson } from "@/lib/portfolio/home-page"
import type { BlogPost, ClientLogo, NavItem, Project, SitePageSeo, SitePublic, Testimonial } from "@/lib/portfolio/types"

export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && getSupabasePublishableKey())
}

function parseNavItems(raw: unknown): NavItem[] {
  if (!Array.isArray(raw)) return fallbackNav
  const out: NavItem[] = []
  for (const item of raw) {
    if (
      item &&
      typeof item === "object" &&
      "href" in item &&
      "label" in item &&
      typeof (item as NavItem).href === "string" &&
      typeof (item as NavItem).label === "string"
    ) {
      out.push({ href: (item as NavItem).href, label: (item as NavItem).label })
    }
  }
  return out.length ? out : fallbackNav
}

function parseParagraphs(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((p): p is string => typeof p === "string")
}

export const getSiteAndNav = cache(async (): Promise<{ site: SitePublic; nav: NavItem[] }> => {
  if (!isSupabaseConfigured()) {
    return { site: fallbackSite, nav: fallbackNav }
  }

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("site_config")
      .select("*")
      .eq("id", SITE_CONFIG_ID)
      .maybeSingle()

    if (error || !data) {
      return { site: fallbackSite, nav: fallbackNav }
    }

    const pageSeo: SitePageSeo = {
      home: {
        metaTitle: typeof data.seo_home_title === "string" ? data.seo_home_title : "",
        metaDescription:
          typeof data.seo_home_description === "string" ? data.seo_home_description : "",
        ogImagePublicId:
          typeof data.seo_home_og_public_id === "string" ? data.seo_home_og_public_id : "",
      },
      projects: {
        metaTitle: typeof data.seo_projects_title === "string" ? data.seo_projects_title : "",
        metaDescription:
          typeof data.seo_projects_description === "string" ? data.seo_projects_description : "",
        ogImagePublicId:
          typeof data.seo_projects_og_public_id === "string" ? data.seo_projects_og_public_id : "",
      },
      blog: {
        metaTitle: typeof data.seo_blog_title === "string" ? data.seo_blog_title : "",
        metaDescription:
          typeof data.seo_blog_description === "string" ? data.seo_blog_description : "",
        ogImagePublicId:
          typeof data.seo_blog_og_public_id === "string" ? data.seo_blog_og_public_id : "",
      },
      about: {
        metaTitle: typeof data.seo_about_title === "string" ? data.seo_about_title : "",
        metaDescription:
          typeof data.seo_about_description === "string" ? data.seo_about_description : "",
        ogImagePublicId:
          typeof data.seo_about_og_public_id === "string" ? data.seo_about_og_public_id : "",
      },
    }

    const site: SitePublic = {
      name: data.name || fallbackSite.name,
      tagline: data.tagline || fallbackSite.tagline,
      description: data.description || fallbackSite.description,
      email: data.email || fallbackSite.email,
      links: {
        linkedin: data.linkedin_url ?? fallbackSite.links.linkedin,
        github: data.github_url ?? fallbackSite.links.github,
        twitter: data.twitter_url ?? fallbackSite.links.twitter,
      },
      footerNote: data.footer_note?.trim() || fallbackSite.footerNote,
      avatarPublicId:
        typeof data.avatar_public_id === "string"
          ? data.avatar_public_id
          : fallbackSite.avatarPublicId,
      logoPublicId:
        typeof data.logo_public_id === "string" ? data.logo_public_id : fallbackSite.logoPublicId,
      googleFontFamily: sanitizeGoogleFontFamily(data.google_font_family),
      homePage: parseHomePageJson(data.home_page),
      pageSeo,
    }

    return { site, nav: parseNavItems(data.nav_items) }
  } catch {
    return { site: fallbackSite, nav: fallbackNav }
  }
})

export async function getProjects(): Promise<Project[]> {
  if (!isSupabaseConfigured()) return fallbackProjects

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("projects")
      .select(
        "slug,title,summary,summary_html,tags,year,href,sort_order,featured_image_public_id,meta_title,meta_description"
      )
      .order("sort_order", { ascending: true })

    if (error || !data?.length) return fallbackProjects

    return data.map((row) => ({
      slug: row.slug,
      title: row.title,
      summary: row.summary,
      summaryHtml: typeof row.summary_html === "string" ? row.summary_html : "",
      tags: Array.isArray(row.tags) ? row.tags : [],
      year: row.year ?? "",
      href: row.href ?? undefined,
      featuredImagePublicId:
        typeof row.featured_image_public_id === "string" ? row.featured_image_public_id : "",
      metaTitle: typeof row.meta_title === "string" ? row.meta_title : "",
      metaDescription: typeof row.meta_description === "string" ? row.meta_description : "",
    }))
  } catch {
    return fallbackProjects
  }
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  if (!isSupabaseConfigured()) return fallbackPosts

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("blog_posts")
      .select(
        "slug,title,post_date,excerpt,reading_minutes,paragraphs,body_html,featured_image_public_id,meta_title,meta_description"
      )
      .order("post_date", { ascending: false })

    if (error || !data?.length) return fallbackPosts

    return data.map((row) => ({
      slug: row.slug,
      title: row.title,
      date: row.post_date,
      excerpt: row.excerpt,
      readingMinutes: row.reading_minutes ?? 5,
      paragraphs: parseParagraphs(row.paragraphs),
      bodyHtml: typeof row.body_html === "string" ? row.body_html : "",
      featuredImagePublicId:
        typeof row.featured_image_public_id === "string" ? row.featured_image_public_id : "",
      metaTitle: typeof row.meta_title === "string" ? row.meta_title : "",
      metaDescription: typeof row.meta_description === "string" ? row.meta_description : "",
    }))
  } catch {
    return fallbackPosts
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
  if (!isSupabaseConfigured()) {
    return getPostBySlugFrom(fallbackPosts, slug)
  }

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("blog_posts")
      .select(
        "slug,title,post_date,excerpt,reading_minutes,paragraphs,body_html,featured_image_public_id,meta_title,meta_description"
      )
      .eq("slug", slug)
      .maybeSingle()

    if (error || !data) {
      return getPostBySlugFrom(fallbackPosts, slug)
    }

    return {
      slug: data.slug,
      title: data.title,
      date: data.post_date,
      excerpt: data.excerpt,
      readingMinutes: data.reading_minutes ?? 5,
      paragraphs: parseParagraphs(data.paragraphs),
      bodyHtml: typeof data.body_html === "string" ? data.body_html : "",
      featuredImagePublicId:
        typeof data.featured_image_public_id === "string" ? data.featured_image_public_id : "",
      metaTitle: typeof data.meta_title === "string" ? data.meta_title : "",
      metaDescription: typeof data.meta_description === "string" ? data.meta_description : "",
    }
  } catch {
    return getPostBySlugFrom(fallbackPosts, slug)
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  if (!isSupabaseConfigured()) {
    return getProjectBySlugFrom(fallbackProjects, slug)
  }

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("projects")
      .select(
        "slug,title,summary,summary_html,tags,year,href,sort_order,featured_image_public_id,meta_title,meta_description"
      )
      .eq("slug", slug)
      .maybeSingle()

    if (error || !data) {
      return getProjectBySlugFrom(fallbackProjects, slug)
    }

    return {
      slug: data.slug,
      title: data.title,
      summary: data.summary,
      summaryHtml: typeof data.summary_html === "string" ? data.summary_html : "",
      tags: Array.isArray(data.tags) ? data.tags : [],
      year: data.year ?? "",
      href: data.href ?? undefined,
      featuredImagePublicId:
        typeof data.featured_image_public_id === "string" ? data.featured_image_public_id : "",
      metaTitle: typeof data.meta_title === "string" ? data.meta_title : "",
      metaDescription: typeof data.meta_description === "string" ? data.meta_description : "",
    }
  } catch {
    return getProjectBySlugFrom(fallbackProjects, slug)
  }
}

export async function getClientLogos(): Promise<ClientLogo[]> {
  if (!isSupabaseConfigured()) return []

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("client_logos")
      .select("id,company_name,website_url,logo_public_id,sort_order")
      .order("sort_order", { ascending: true })

    if (error) return []
    if (!data?.length) return []

    return data.map((row) => ({
      id: row.id,
      companyName: typeof row.company_name === "string" ? row.company_name : "",
      websiteUrl: typeof row.website_url === "string" ? row.website_url : "",
      logoPublicId: typeof row.logo_public_id === "string" ? row.logo_public_id : "",
      sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
    }))
  } catch {
    return []
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (!isSupabaseConfigured()) return []

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("testimonials")
      .select("id,quote,author_name,author_title,author_avatar_public_id,sort_order")
      .order("sort_order", { ascending: true })

    if (error) return []
    if (!data?.length) return []

    return data.map((row) => ({
      id: row.id,
      quote: typeof row.quote === "string" ? row.quote : "",
      authorName: typeof row.author_name === "string" ? row.author_name : "",
      authorTitle: typeof row.author_title === "string" ? row.author_title : "",
      authorAvatarPublicId:
        typeof row.author_avatar_public_id === "string" ? row.author_avatar_public_id : "",
      sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
    }))
  } catch {
    return []
  }
}

export const getResumeProfile = cache(async (): Promise<ResumePublic> => {
  if (!isSupabaseConfigured()) {
    return fallbackResumeProfile
  }

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("resume_profile")
      .select("*")
      .eq("id", RESUME_PROFILE_ID)
      .maybeSingle()

    if (error || !data) {
      return fallbackResumeProfile
    }

    return mapResumeDbRowToPublic(data)
  } catch {
    return fallbackResumeProfile
  }
})
