import { RESUME_PROFILE_ID, SITE_CONFIG_ID } from "@/lib/portfolio/constants"
import { mapResumeDbRowToPublic } from "@/lib/portfolio/resume-map"
import type { ResumePublic } from "@/lib/portfolio/resume-types"
import type { BlogPost, ClientLogo, NavItem, Project, Testimonial } from "@/lib/portfolio/types"
import { isSupabaseConfigured } from "@/lib/portfolio/queries"
import { createClient } from "@/lib/supabase/server"

export type SiteConfigRow = {
  id: string
  name: string
  tagline: string
  description: string
  email: string
  linkedin_url: string
  github_url: string
  twitter_url: string
  footer_note: string
  avatar_public_id: string
  logo_public_id: string
  google_font_family: string
  nav_items: NavItem[]
  home_page: unknown
  seo_home_title: string
  seo_home_description: string
  seo_home_og_public_id: string
  seo_projects_title: string
  seo_projects_description: string
  seo_projects_og_public_id: string
  seo_blog_title: string
  seo_blog_description: string
  seo_blog_og_public_id: string
  seo_about_title: string
  seo_about_description: string
  seo_about_og_public_id: string
}

export type ProjectRow = Project & {
  id: string
  sort_order: number
}

export type BlogPostRow = BlogPost & {
  id: string
}

function parseNav(raw: unknown): NavItem[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (x): x is NavItem =>
      typeof x === "object" &&
      x !== null &&
      "href" in x &&
      "label" in x &&
      typeof (x as NavItem).href === "string" &&
      typeof (x as NavItem).label === "string"
  )
}

function parseParagraphs(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((p): p is string => typeof p === "string")
}

export async function fetchSiteConfigRow(): Promise<SiteConfigRow | null> {
  if (!isSupabaseConfigured()) return null

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("site_config")
    .select("*")
    .eq("id", SITE_CONFIG_ID)
    .maybeSingle()

  if (error || !data) return null

  return {
    id: data.id,
    name: data.name ?? "",
    tagline: data.tagline ?? "",
    description: data.description ?? "",
    email: data.email ?? "",
    linkedin_url: data.linkedin_url ?? "",
    github_url: data.github_url ?? "",
    twitter_url: data.twitter_url ?? "",
    footer_note: data.footer_note ?? "",
    avatar_public_id:
      typeof data.avatar_public_id === "string" ? data.avatar_public_id : "",
    logo_public_id: typeof data.logo_public_id === "string" ? data.logo_public_id : "",
    google_font_family:
      typeof data.google_font_family === "string" ? data.google_font_family : "",
    nav_items: parseNav(data.nav_items),
    home_page: data.home_page ?? {},
    seo_home_title: typeof data.seo_home_title === "string" ? data.seo_home_title : "",
    seo_home_description:
      typeof data.seo_home_description === "string" ? data.seo_home_description : "",
    seo_home_og_public_id:
      typeof data.seo_home_og_public_id === "string" ? data.seo_home_og_public_id : "",
    seo_projects_title: typeof data.seo_projects_title === "string" ? data.seo_projects_title : "",
    seo_projects_description:
      typeof data.seo_projects_description === "string" ? data.seo_projects_description : "",
    seo_projects_og_public_id:
      typeof data.seo_projects_og_public_id === "string" ? data.seo_projects_og_public_id : "",
    seo_blog_title: typeof data.seo_blog_title === "string" ? data.seo_blog_title : "",
    seo_blog_description:
      typeof data.seo_blog_description === "string" ? data.seo_blog_description : "",
    seo_blog_og_public_id:
      typeof data.seo_blog_og_public_id === "string" ? data.seo_blog_og_public_id : "",
    seo_about_title: typeof data.seo_about_title === "string" ? data.seo_about_title : "",
    seo_about_description:
      typeof data.seo_about_description === "string" ? data.seo_about_description : "",
    seo_about_og_public_id:
      typeof data.seo_about_og_public_id === "string" ? data.seo_about_og_public_id : "",
  }
}

export async function fetchProjectById(id: string): Promise<ProjectRow | null> {
  if (!isSupabaseConfigured()) return null

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("projects")
    .select(
      "id,slug,title,summary,summary_html,tags,year,href,sort_order,featured_image_public_id,meta_title,meta_description"
    )
    .eq("id", id)
    .maybeSingle()

  if (error || !data) return null

  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    summary: data.summary,
    summaryHtml: typeof data.summary_html === "string" ? data.summary_html : "",
    tags: Array.isArray(data.tags) ? data.tags : [],
    year: data.year ?? "",
    href: data.href ?? undefined,
    sort_order: data.sort_order ?? 0,
    featuredImagePublicId:
      typeof data.featured_image_public_id === "string" ? data.featured_image_public_id : "",
    metaTitle: typeof data.meta_title === "string" ? data.meta_title : "",
    metaDescription: typeof data.meta_description === "string" ? data.meta_description : "",
  }
}

export async function fetchBlogById(id: string): Promise<BlogPostRow | null> {
  if (!isSupabaseConfigured()) return null

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("blog_posts")
    .select(
      "id,slug,title,post_date,excerpt,reading_minutes,paragraphs,body_html,featured_image_public_id,meta_title,meta_description"
    )
    .eq("id", id)
    .maybeSingle()

  if (error || !data) return null

  return {
    id: data.id,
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
}

export async function fetchProjectRows(): Promise<ProjectRow[]> {
  if (!isSupabaseConfigured()) return []

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("projects")
    .select(
      "id,slug,title,summary,summary_html,tags,year,href,sort_order,featured_image_public_id,meta_title,meta_description"
    )
    .order("sort_order", { ascending: true })

  if (error || !data) return []

  return data.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    summaryHtml: typeof row.summary_html === "string" ? row.summary_html : "",
    tags: Array.isArray(row.tags) ? row.tags : [],
    year: row.year ?? "",
    href: row.href ?? undefined,
    sort_order: row.sort_order ?? 0,
    featuredImagePublicId:
      typeof row.featured_image_public_id === "string" ? row.featured_image_public_id : "",
    metaTitle: typeof row.meta_title === "string" ? row.meta_title : "",
    metaDescription: typeof row.meta_description === "string" ? row.meta_description : "",
  }))
}

export async function fetchBlogRows(): Promise<BlogPostRow[]> {
  if (!isSupabaseConfigured()) return []

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("blog_posts")
    .select(
      "id,slug,title,post_date,excerpt,reading_minutes,paragraphs,body_html,featured_image_public_id,meta_title,meta_description"
    )
    .order("post_date", { ascending: false })

  if (error || !data) return []

  return data.map((row) => ({
    id: row.id,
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
}

export type ClientLogoRow = ClientLogo

export async function fetchClientLogoRows(): Promise<ClientLogoRow[]> {
  if (!isSupabaseConfigured()) return []

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("client_logos")
    .select("id,company_name,website_url,logo_public_id,sort_order")
    .order("sort_order", { ascending: true })

  if (error || !data) return []

  return data.map((row) => ({
    id: row.id,
    companyName: typeof row.company_name === "string" ? row.company_name : "",
    websiteUrl: typeof row.website_url === "string" ? row.website_url : "",
    logoPublicId: typeof row.logo_public_id === "string" ? row.logo_public_id : "",
    sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
  }))
}

export async function fetchClientLogoById(id: string): Promise<ClientLogoRow | null> {
  if (!isSupabaseConfigured()) return null

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("client_logos")
    .select("id,company_name,website_url,logo_public_id,sort_order")
    .eq("id", id)
    .maybeSingle()

  if (error || !data) return null

  return {
    id: data.id,
    companyName: typeof data.company_name === "string" ? data.company_name : "",
    websiteUrl: typeof data.website_url === "string" ? data.website_url : "",
    logoPublicId: typeof data.logo_public_id === "string" ? data.logo_public_id : "",
    sortOrder: typeof data.sort_order === "number" ? data.sort_order : 0,
  }
}

export type TestimonialRow = Testimonial

export async function fetchTestimonialRows(): Promise<TestimonialRow[]> {
  if (!isSupabaseConfigured()) return []

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("testimonials")
    .select("id,quote,author_name,author_title,author_avatar_public_id,sort_order")
    .order("sort_order", { ascending: true })

  if (error || !data) return []

  return data.map((row) => ({
    id: row.id,
    quote: typeof row.quote === "string" ? row.quote : "",
    authorName: typeof row.author_name === "string" ? row.author_name : "",
    authorTitle: typeof row.author_title === "string" ? row.author_title : "",
    authorAvatarPublicId:
      typeof row.author_avatar_public_id === "string" ? row.author_avatar_public_id : "",
    sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
  }))
}

export async function fetchTestimonialById(id: string): Promise<TestimonialRow | null> {
  if (!isSupabaseConfigured()) return null

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("testimonials")
    .select("id,quote,author_name,author_title,author_avatar_public_id,sort_order")
    .eq("id", id)
    .maybeSingle()

  if (error || !data) return null

  return {
    id: data.id,
    quote: typeof data.quote === "string" ? data.quote : "",
    authorName: typeof data.author_name === "string" ? data.author_name : "",
    authorTitle: typeof data.author_title === "string" ? data.author_title : "",
    authorAvatarPublicId:
      typeof data.author_avatar_public_id === "string" ? data.author_avatar_public_id : "",
    sortOrder: typeof data.sort_order === "number" ? data.sort_order : 0,
  }
}

export type ResumeProfileAdmin = ResumePublic & {
  updated_at: string
}

export async function fetchResumeProfileRow(): Promise<ResumeProfileAdmin | null> {
  if (!isSupabaseConfigured()) return null

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("resume_profile")
    .select("*")
    .eq("id", RESUME_PROFILE_ID)
    .maybeSingle()

  if (error || !data) return null

  return {
    ...mapResumeDbRowToPublic(data),
    updated_at: data.updated_at ?? "",
  }
}
