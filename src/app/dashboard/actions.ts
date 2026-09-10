"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { isDashboardAdmin } from "@/lib/auth/dashboard"
import { sanitizeGoogleFontFamily } from "@/lib/google-fonts"
import { sanitizeThemeColor } from "@/lib/theme-color"
import { RESUME_PROFILE_ID, SITE_CONFIG_ID } from "@/lib/portfolio/constants"
import type { ResumePublic } from "@/lib/portfolio/resume-types"
import { persistFeaturedImageReference } from "@/lib/cloudinary"
import { stripHtmlToPlain } from "@/lib/html-utils"
import { uploadImageBuffer } from "@/lib/cloudinary-server"
import { parseHomePageJson } from "@/lib/portfolio/home-page"
import { parseNavigation } from "@/lib/portfolio/navigation"
import { parseMeetingEmbed } from "@/lib/meeting-embed"
import { createClient } from "@/lib/supabase/server"

export type ActionResult = {
  error?: string
  success?: boolean
  publicId?: string
  /** Direct HTTPS URL from Cloudinary right after upload (dashboard preview). */
  secureUrl?: string
  /** Set when a new DB row is created (e.g. client logo). */
  id?: string
}

const MAX_HERO_UPLOAD_BYTES = 5 * 1024 * 1024
const HERO_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"])

/** Some browsers (especially Windows) omit `file.type`; fall back to extension. */
function isAllowedImageUpload(file: File): boolean {
  if (file.type && HERO_IMAGE_MIMES.has(file.type)) return true
  if (
    file.type === "application/octet-stream" ||
    file.type === "" ||
    !file.type
  ) {
    return /\.(jpe?g|png|webp|gif)$/i.test(file.name)
  }
  return false
}

async function guard(): Promise<void> {
  if (!(await isDashboardAdmin())) {
    throw new Error("Unauthorized")
  }
}

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

function revalidatePublicSite() {
  revalidatePath("/", "layout")
  revalidatePath("/projects")
  revalidatePath("/blog")
  revalidatePath("/about")
  revalidatePath("/contact")
}

function revalidateProjectAndBlogPaths(slug: string, kind: "project" | "blog") {
  if (kind === "project") {
    revalidatePath(`/projects/${slug}`)
  } else {
    revalidatePath(`/blog/${slug}`)
  }
}

export async function signOutAction(): Promise<void> {
  try {
    const supabase = await createClient()
    await supabase.auth.signOut()
  } catch {
    /* env misconfigured or no session */
  }
  redirect("/dashboard/login")
}

export async function updateSiteConfigAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()

  const navRaw = String(formData.get("nav_items") ?? "").trim()
  let nav_items: unknown = []
  try {
    nav_items = JSON.parse(navRaw || "[]")
  } catch {
    return { error: "Navigation JSON is invalid." }
  }
  if (!Array.isArray(nav_items) || parseNavigation(nav_items).length !== nav_items.length) {
    return { error: "Each menu item needs a label and a valid path, anchor, or HTTP(S) link." }
  }
  nav_items = parseNavigation(nav_items)

  const payload = {
    id: SITE_CONFIG_ID,
    name: String(formData.get("name") ?? "").trim(),
    tagline: String(formData.get("tagline") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    linkedin_url: String(formData.get("linkedin_url") ?? "").trim(),
    github_url: String(formData.get("github_url") ?? "").trim(),
    twitter_url: String(formData.get("twitter_url") ?? "").trim(),
    footer_note: String(formData.get("footer_note") ?? "").trim(),
    avatar_public_id: String(formData.get("avatar_public_id") ?? "").trim(),
    logo_public_id: persistFeaturedImageReference(String(formData.get("logo_public_id") ?? "")),
    google_font_family: sanitizeGoogleFontFamily(String(formData.get("google_font_family") ?? "")),
    theme_color: sanitizeThemeColor(formData.get("theme_color")),
    nav_items,
  }

  const { error } = await supabase.from("site_config").upsert(payload, { onConflict: "id" })
  if (error) return { error: error.message }

  revalidatePublicSite()
  return { success: true }
}

export async function updateHomePageAndSeoAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const { data: existingRow, error: readError } = await supabase
    .from("site_config")
    .select("home_page")
    .eq("id", SITE_CONFIG_ID)
    .maybeSingle()
  if (readError) return { error: readError.message }
  const prevHome = parseHomePageJson(existingRow?.home_page ?? {})
  const meetingEmbedCode = String(formData.get("meeting_embed_code") ?? "").trim()
  if (meetingEmbedCode && !parseMeetingEmbed(meetingEmbedCode)) {
    return { error: "Paste an HTTPS booking URL, an iframe embed, or a Calendly inline embed code." }
  }

  const home_page = {
    ...prevHome,
    heroTitle: String(formData.get("hero_title") ?? "").trim(),
    heroContactText: String(formData.get("hero_contact_text") ?? "").trim(),
    heroIntro: String(formData.get("hero_intro") ?? "").trim(),
    selectedWorkTitle: String(formData.get("selected_work_title") ?? "").trim(),
    selectedWorkDescription: String(formData.get("selected_work_description") ?? "").trim(),
    writingTitle: String(formData.get("writing_title") ?? "").trim(),
    writingDescription: String(formData.get("writing_description") ?? "").trim(),
    meetingEmbedCode,
    projectsListing: {
      kicker: String(formData.get("projects_list_kicker") ?? "").trim(),
      title: String(formData.get("projects_list_title") ?? "").trim(),
      description: String(formData.get("projects_list_description") ?? "").trim(),
    },
    blogListing: {
      kicker: String(formData.get("blog_list_kicker") ?? "").trim(),
      title: String(formData.get("blog_list_title") ?? "").trim(),
      description: String(formData.get("blog_list_description") ?? "").trim(),
    },
  }

  const { error } = await supabase.from("site_config").update({ home_page }).eq("id", SITE_CONFIG_ID)
  if (error) return { error: error.message }

  revalidatePublicSite()
  revalidatePath("/dashboard/site")
  return { success: true }
}

export async function saveHeadScriptsAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const headScripts = String(formData.get("head_scripts") ?? "").trim()
  if (headScripts.length > 20000) return { error: "Header scripts must be under 20,000 characters." }

  const supabase = await createClient()
  const { data: existingRow, error: readErr } = await supabase
    .from("site_config")
    .select("home_page")
    .eq("id", SITE_CONFIG_ID)
    .maybeSingle()
  if (readErr) return { error: readErr.message }

  const home_page = { ...parseHomePageJson(existingRow?.home_page ?? {}), headScripts }
  const { error } = await supabase.from("site_config").update({ home_page }).eq("id", SITE_CONFIG_ID)
  if (error) return { error: error.message }

  revalidatePublicSite()
  revalidatePath("/dashboard/seo")
  return { success: true }
}

export async function updateClientLogosSectionCopyAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const { data: existingRow, error: readErr } = await supabase
    .from("site_config")
    .select("home_page")
    .eq("id", SITE_CONFIG_ID)
    .maybeSingle()
  if (readErr) return { error: readErr.message }

  const base = parseHomePageJson(existingRow?.home_page ?? {})
  const home_page = {
    ...base,
    clientLogosTitle: String(formData.get("client_logos_section_title") ?? "").trim(),
    clientLogosDescription: String(formData.get("client_logos_section_description") ?? "").trim(),
  }

  const { error } = await supabase.from("site_config").update({ home_page }).eq("id", SITE_CONFIG_ID)
  if (error) return { error: error.message }

  revalidatePublicSite()
  revalidatePath("/dashboard/client-logos")
  return { success: true }
}

export async function saveClientLogoAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const id = String(formData.get("id") ?? "").trim()
  const company_name = String(formData.get("company_name") ?? "").trim()
  if (!company_name) return { error: "Company name is required." }

  const website_url = String(formData.get("website_url") ?? "").trim()
  const logo_public_id = persistFeaturedImageReference(String(formData.get("logo_public_id") ?? ""))
  const sort_order = Number.parseInt(String(formData.get("sort_order") ?? "0"), 10) || 0

  const row = {
    company_name,
    website_url,
    logo_public_id,
    sort_order,
  }

  if (id) {
    const { error } = await supabase.from("client_logos").update(row).eq("id", id)
    if (error) return { error: error.message }
    revalidatePublicSite()
    revalidatePath("/dashboard/client-logos")
    return { success: true }
  }

  const { data: maxRow } = await supabase
    .from("client_logos")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle()
  const nextOrder = typeof maxRow?.sort_order === "number" ? maxRow.sort_order + 1 : sort_order || 0
  const { data: inserted, error } = await supabase
    .from("client_logos")
    .insert({
      ...row,
      sort_order: sort_order || nextOrder,
    })
    .select("id")
    .single()

  if (error) return { error: error.message }

  revalidatePublicSite()
  revalidatePath("/dashboard/client-logos")
  return { success: true, id: inserted?.id }
}

export async function deleteClientLogoAction(id: string): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const { error } = await supabase.from("client_logos").delete().eq("id", id)
  if (error) return { error: error.message }

  revalidatePublicSite()
  revalidatePath("/dashboard/client-logos")
  return { success: true }
}

export async function updateTestimonialsSectionCopyAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const { data: existingRow, error: readErr } = await supabase
    .from("site_config")
    .select("home_page")
    .eq("id", SITE_CONFIG_ID)
    .maybeSingle()
  if (readErr) return { error: readErr.message }

  const base = parseHomePageJson(existingRow?.home_page ?? {})
  const home_page = {
    ...base,
    testimonialsTitle: String(formData.get("testimonials_section_title") ?? "").trim(),
    testimonialsDescription: String(formData.get("testimonials_section_description") ?? "").trim(),
  }

  const { error } = await supabase.from("site_config").update({ home_page }).eq("id", SITE_CONFIG_ID)
  if (error) return { error: error.message }

  revalidatePublicSite()
  revalidatePath("/dashboard/testimonials")
  return { success: true }
}

export async function saveTestimonialAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const id = String(formData.get("id") ?? "").trim()
  const quote = String(formData.get("quote") ?? "").trim()
  if (!quote) return { error: "Quote is required." }

  const author_name = String(formData.get("author_name") ?? "").trim()
  if (!author_name) return { error: "Author name is required." }

  const author_title = String(formData.get("author_title") ?? "").trim()
  const author_avatar_public_id = persistFeaturedImageReference(
    String(formData.get("author_avatar_public_id") ?? "").trim(),
  ).slice(0, 500)
  const sort_order = Number.parseInt(String(formData.get("sort_order") ?? "0"), 10) || 0

  const row = {
    quote: quote.slice(0, 12000),
    author_name,
    author_title: author_title.slice(0, 500),
    author_avatar_public_id,
    sort_order,
  }

  if (id) {
    const { error } = await supabase.from("testimonials").update(row).eq("id", id)
    if (error) return { error: error.message }
    revalidatePublicSite()
    revalidatePath("/dashboard/testimonials")
    return { success: true }
  }

  const { data: maxRow } = await supabase
    .from("testimonials")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle()
  const nextOrder = typeof maxRow?.sort_order === "number" ? maxRow.sort_order + 1 : sort_order || 0
  const { data: inserted, error } = await supabase
    .from("testimonials")
    .insert({
      ...row,
      sort_order: sort_order || nextOrder,
    })
    .select("id")
    .single()

  if (error) return { error: error.message }

  revalidatePublicSite()
  revalidatePath("/dashboard/testimonials")
  return { success: true, id: inserted?.id }
}

export async function deleteTestimonialAction(id: string): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const { error } = await supabase.from("testimonials").delete().eq("id", id)
  if (error) return { error: error.message }

  revalidatePublicSite()
  revalidatePath("/dashboard/testimonials")
  return { success: true }
}

export async function uploadHeroImageAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const file = formData.get("file")
  if (!file || !(file instanceof File)) {
    return { error: "Choose an image file." }
  }
  if (file.size === 0) {
    return { error: "Empty file." }
  }
  if (file.size > MAX_HERO_UPLOAD_BYTES) {
    return { error: "Image too large (max 5 MB)." }
  }
  if (!isAllowedImageUpload(file)) {
    return { error: "Use JPEG, PNG, WebP, or GIF." }
  }

  let buffer: Buffer
  try {
    buffer = Buffer.from(await file.arrayBuffer())
  } catch {
    return { error: "Could not read the file." }
  }

  let publicId: string
  let secureUrl: string
  try {
    const uploaded = await uploadImageBuffer(buffer)
    publicId = uploaded.public_id
    secureUrl = uploaded.secure_url
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Cloudinary upload failed."
    return { error: msg }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("site_config")
    .update({ avatar_public_id: publicId })
    .eq("id", SITE_CONFIG_ID)

  if (error) return { error: error.message }

  revalidatePublicSite()
  return { success: true, publicId, secureUrl }
}

const SITE_LOGO_FOLDER =
  process.env.CLOUDINARY_SITE_LOGO_FOLDER?.trim() ?? "portfolio/site-logo"

const SITE_FAVICON_FOLDER =
  process.env.CLOUDINARY_SITE_FAVICON_FOLDER?.trim() ?? "portfolio/site-favicon"

export async function uploadSiteLogoAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const file = formData.get("file")
  if (!file || !(file instanceof File)) {
    return { error: "Choose an image file." }
  }
  if (file.size === 0) {
    return { error: "Empty file." }
  }
  if (file.size > MAX_HERO_UPLOAD_BYTES) {
    return { error: "Image too large (max 5 MB)." }
  }
  if (!isAllowedImageUpload(file)) {
    return { error: "Use JPEG, PNG, WebP, or GIF." }
  }

  let buffer: Buffer
  try {
    buffer = Buffer.from(await file.arrayBuffer())
  } catch {
    return { error: "Could not read the file." }
  }

  let publicId: string
  let secureUrl: string
  try {
    const uploaded = await uploadImageBuffer(buffer, { folder: SITE_LOGO_FOLDER })
    publicId = uploaded.public_id
    secureUrl = uploaded.secure_url
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Cloudinary upload failed."
    return { error: msg }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("site_config")
    .update({ logo_public_id: publicId })
    .eq("id", SITE_CONFIG_ID)

  if (error) return { error: error.message }

  revalidatePublicSite()
  return { success: true, publicId, secureUrl }
}

export async function clearSiteLogoAction(): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("site_config")
    .update({ logo_public_id: "" })
    .eq("id", SITE_CONFIG_ID)

  if (error) return { error: error.message }

  revalidatePublicSite()
  return { success: true }
}

export async function uploadFaviconAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const file = formData.get("file")
  if (!file || !(file instanceof File)) {
    return { error: "Choose an image file." }
  }
  if (file.size === 0) {
    return { error: "Empty file." }
  }
  if (file.size > MAX_HERO_UPLOAD_BYTES) {
    return { error: "Image too large (max 5 MB)." }
  }
  if (!isAllowedImageUpload(file)) {
    return { error: "Use JPEG, PNG, WebP, or GIF." }
  }

  let buffer: Buffer
  try {
    buffer = Buffer.from(await file.arrayBuffer())
  } catch {
    return { error: "Could not read the file." }
  }

  let publicId: string
  let secureUrl: string
  try {
    const uploaded = await uploadImageBuffer(buffer, { folder: SITE_FAVICON_FOLDER })
    publicId = uploaded.public_id
    secureUrl = uploaded.secure_url
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Cloudinary upload failed."
    return { error: msg }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("site_config")
    .update({ favicon_public_id: publicId })
    .eq("id", SITE_CONFIG_ID)

  if (error) return { error: error.message }

  revalidatePublicSite()
  return { success: true, publicId, secureUrl }
}

export async function clearFaviconAction(): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("site_config")
    .update({ favicon_public_id: "" })
    .eq("id", SITE_CONFIG_ID)

  if (error) return { error: error.message }

  revalidatePublicSite()
  return { success: true }
}

export async function uploadFeaturedImageAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const targetRaw = String(formData.get("target") ?? "").trim()

  const file = formData.get("file")
  if (!file || !(file instanceof File)) {
    return { error: "Choose an image file." }
  }
  if (file.size === 0) {
    return { error: "Empty file." }
  }
  if (file.size > MAX_HERO_UPLOAD_BYTES) {
    return { error: "Image too large (max 5 MB)." }
  }
  if (!isAllowedImageUpload(file)) {
    return { error: "Use JPEG, PNG, WebP, or GIF." }
  }

  let buffer: Buffer
  try {
    buffer = Buffer.from(await file.arrayBuffer())
  } catch {
    return { error: "Could not read the file." }
  }

  if (targetRaw === "testimonial") {
    const entityId = String(formData.get("entityId") ?? "").trim()
    if (!entityId) {
      return { error: "Save the testimonial first, then upload its avatar." }
    }
    const folder =
      process.env.CLOUDINARY_TESTIMONIALS_FOLDER?.trim() ?? "portfolio/testimonials"
    let publicId: string
    let secureUrl: string
    try {
      const uploaded = await uploadImageBuffer(buffer, { folder })
      publicId = uploaded.public_id
      secureUrl = uploaded.secure_url
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Cloudinary upload failed."
      return { error: msg }
    }
    const supabase = await createClient()
    const stored = persistFeaturedImageReference(secureUrl)
    const { error } = await supabase
      .from("testimonials")
      .update({ author_avatar_public_id: stored })
      .eq("id", entityId)
    if (error) return { error: error.message }
    revalidatePublicSite()
    revalidatePath("/dashboard/testimonials")
    revalidatePath(`/dashboard/testimonials/${entityId}`)
    return { success: true, publicId, secureUrl }
  }

  if (targetRaw === "client_logo") {
    const entityId = String(formData.get("entityId") ?? "").trim()
    if (!entityId) {
      return { error: "Save the company entry first, then upload its logo." }
    }
    const folder =
      process.env.CLOUDINARY_CLIENT_LOGOS_FOLDER?.trim() ?? "portfolio/client-logos"
    let publicId: string
    let secureUrl: string
    try {
      const uploaded = await uploadImageBuffer(buffer, { folder })
      publicId = uploaded.public_id
      secureUrl = uploaded.secure_url
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Cloudinary upload failed."
      return { error: msg }
    }
    const supabase = await createClient()
    const stored = persistFeaturedImageReference(secureUrl)
    const { error } = await supabase
      .from("client_logos")
      .update({ logo_public_id: stored })
      .eq("id", entityId)
    if (error) return { error: error.message }
    revalidatePublicSite()
    revalidatePath("/dashboard/client-logos")
    return { success: true, publicId, secureUrl }
  }

  if (targetRaw !== "project" && targetRaw !== "blog") {
    return { error: "Invalid upload target." }
  }

  const entityId = String(formData.get("entityId") ?? "").trim()

  const folder =
    targetRaw === "blog"
      ? (process.env.CLOUDINARY_BLOG_FOLDER?.trim() ?? "portfolio/blog")
      : (process.env.CLOUDINARY_PROJECTS_FOLDER?.trim() ?? "portfolio/projects")

  let publicId: string
  let secureUrl: string
  try {
    const uploaded = await uploadImageBuffer(buffer, { folder })
    publicId = uploaded.public_id
    secureUrl = uploaded.secure_url
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Cloudinary upload failed."
    return { error: msg }
  }

  const supabase = await createClient()

  if (entityId) {
    const table = targetRaw === "blog" ? "blog_posts" : "projects"
    const rpc = await supabase.rpc("dashboard_set_featured_image", {
      p_target: targetRaw,
      p_entity_id: entityId,
      p_featured_value: secureUrl,
    })

    let persistError = rpc.error
    if (rpc.error) {
      const up = await supabase
        .from(table)
        .update({ featured_image_public_id: secureUrl })
        .eq("id", entityId)
      persistError = up.error
    }

    if (persistError) return { error: persistError.message }

    revalidatePublicSite()
    if (targetRaw === "blog") {
      revalidatePath("/dashboard/blog")
      revalidatePath(`/dashboard/blog/${entityId}`)
    } else {
      revalidatePath("/dashboard/projects")
      revalidatePath(`/dashboard/projects/${entityId}`)
    }
  }

  return { success: true, publicId, secureUrl }
}

/** Inline images in TipTap body / summary — uploads to Cloudinary (same credentials as featured images). */
export async function uploadEditorImageAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const kind = String(formData.get("kind") ?? "").trim()
  if (kind !== "blog" && kind !== "project") {
    return { error: "Invalid editor upload kind." }
  }

  const file = formData.get("file")
  if (!file || !(file instanceof File)) {
    return { error: "Choose an image file." }
  }
  if (file.size === 0) {
    return { error: "Empty file." }
  }
  if (file.size > MAX_HERO_UPLOAD_BYTES) {
    return { error: "Image too large (max 5 MB)." }
  }
  if (!isAllowedImageUpload(file)) {
    return { error: "Use JPEG, PNG, WebP, or GIF." }
  }

  let buffer: Buffer
  try {
    buffer = Buffer.from(await file.arrayBuffer())
  } catch {
    return { error: "Could not read the file." }
  }

  const folder =
    kind === "blog"
      ? (process.env.CLOUDINARY_BLOG_EDITOR_FOLDER?.trim() ?? "portfolio/editor/blog")
      : (process.env.CLOUDINARY_PROJECTS_EDITOR_FOLDER?.trim() ?? "portfolio/editor/projects")

  try {
    const uploaded = await uploadImageBuffer(buffer, { folder })
    return { success: true, publicId: uploaded.public_id, secureUrl: uploaded.secure_url }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Cloudinary upload failed."
    return { error: msg }
  }
}

export async function saveProjectAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const id = String(formData.get("id") ?? "").trim()
  const slug = slugify(String(formData.get("slug") ?? ""))
  if (!slug) return { error: "Slug is required (letters, numbers, hyphens)." }

  const title = String(formData.get("title") ?? "").trim()
  if (!title) return { error: "Title is required." }

  const summary_html = String(formData.get("summary_html") ?? "")
  const summaryPlain = stripHtmlToPlain(summary_html).trim()
  if (!summaryPlain) return { error: "Summary is required." }
  const summary = summaryPlain.slice(0, 12000)

  const year = String(formData.get("year") ?? "").trim()
  const hrefRaw = String(formData.get("href") ?? "").trim()
  const href = hrefRaw === "" ? null : hrefRaw
  const sort_order = Number.parseInt(String(formData.get("sort_order") ?? "0"), 10) || 0
  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)

  const featured_image_public_id = persistFeaturedImageReference(
    String(formData.get("featured_image_public_id") ?? "")
  )

  const meta_title = String(formData.get("meta_title") ?? "").trim().slice(0, 200)
  const meta_description = String(formData.get("meta_description") ?? "").trim().slice(0, 320)

  const row = {
    slug,
    title,
    summary,
    summary_html: summary_html.trim().slice(0, 500000),
    tags,
    year,
    href,
    sort_order,
    featured_image_public_id,
    meta_title,
    meta_description,
  }

  if (id) {
    const { error } = await supabase.from("projects").update(row).eq("id", id)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase.from("projects").insert(row)
    if (error) return { error: error.message }
  }

  revalidatePublicSite()
  revalidateProjectAndBlogPaths(slug, "project")
  revalidatePath("/dashboard/projects")
  if (id) revalidatePath(`/dashboard/projects/${id}`)
  return { success: true }
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const { error } = await supabase.from("projects").delete().eq("id", id)
  if (error) return { error: error.message }

  revalidatePublicSite()
  return { success: true }
}

export async function saveBlogPostAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const id = String(formData.get("id") ?? "").trim()
  const slug = slugify(String(formData.get("slug") ?? ""))
  if (!slug) return { error: "Slug is required." }

  const title = String(formData.get("title") ?? "").trim()
  if (!title) return { error: "Title is required." }

  const post_date = String(formData.get("post_date") ?? "").trim()
  if (!post_date) return { error: "Date is required." }

  const excerpt = String(formData.get("excerpt") ?? "").trim()
  const readingMinutes =
    Number.parseInt(String(formData.get("reading_minutes") ?? "5"), 10) || 5

  const body_html = String(formData.get("body_html") ?? "").trim()
  const plainBody = stripHtmlToPlain(body_html).trim()
  if (!plainBody) return { error: "Body is required." }

  const paragraphs = plainBody
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean)

  const featured_image_public_id = persistFeaturedImageReference(
    String(formData.get("featured_image_public_id") ?? "")
  )

  const meta_title = String(formData.get("meta_title") ?? "").trim().slice(0, 200)
  const meta_description = String(formData.get("meta_description") ?? "").trim().slice(0, 320)

  const row = {
    slug,
    title,
    post_date,
    excerpt,
    reading_minutes: readingMinutes,
    paragraphs,
    body_html: body_html.slice(0, 500000),
    featured_image_public_id,
    meta_title,
    meta_description,
  }

  if (id) {
    const { error } = await supabase.from("blog_posts").update(row).eq("id", id)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase.from("blog_posts").insert(row)
    if (error) return { error: error.message }
  }

  revalidatePublicSite()
  revalidateProjectAndBlogPaths(slug, "blog")
  revalidatePath("/dashboard/blog")
  if (id) revalidatePath(`/dashboard/blog/${id}`)
  return { success: true }
}

export async function deleteBlogPostAction(id: string): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const { error } = await supabase.from("blog_posts").delete().eq("id", id)
  if (error) return { error: error.message }

  revalidatePublicSite()
  return { success: true }
}

function clampStr(s: string, max: number): string {
  return s.trim().slice(0, max)
}

function normalizeResumeProfile(raw: ResumePublic): ResumePublic {
  const socialProfiles = raw.socialProfiles
    .slice(0, 24)
    .map((x) => ({
      label: clampStr(x.label, 160),
      url: clampStr(x.url, 2048),
    }))
    .filter((x) => x.label && x.url)

  const education = raw.education.slice(0, 24).map((x) => ({
    institution: clampStr(x.institution, 300),
    credential: clampStr(x.credential, 300),
    period: clampStr(x.period, 120),
    details: clampStr(x.details, 2000),
  }))

  const certifications = raw.certifications.slice(0, 40).map((x) => ({
    name: clampStr(x.name, 300),
    issuer: clampStr(x.issuer, 300),
    date: clampStr(x.date, 80),
    url: clampStr(x.url, 2048),
  }))

  const skillSets = raw.skillSets.slice(0, 24).map((x) => ({
    category: clampStr(x.category, 160),
    skills: x.skills.slice(0, 48).map((s) => clampStr(s, 120)).filter(Boolean),
  }))

  const jobExperience = raw.jobExperience.slice(0, 32).map((x) => ({
    company: clampStr(x.company, 300),
    title: clampStr(x.title, 300),
    location: clampStr(x.location, 200),
    start: clampStr(x.start, 80),
    end: clampStr(x.end, 80),
    current: Boolean(x.current),
    highlights: x.highlights.slice(0, 24).map((h) => clampStr(h, 600)).filter(Boolean),
  }))

  return {
    resumePhotoPublicId: persistFeaturedImageReference(raw.resumePhotoPublicId),
    displayName: clampStr(raw.displayName, 200),
    headline: clampStr(raw.headline, 300),
    aboutText: clampStr(raw.aboutText, 12000),
    location: clampStr(raw.location, 300),
    phone: clampStr(raw.phone, 80),
    email: clampStr(raw.email, 320),
    socialProfiles,
    education,
    certifications,
    skillSets,
    jobExperience,
  }
}

export async function saveResumeProfileAction(profile: ResumePublic): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const normalized = normalizeResumeProfile(profile)
  if (!normalized.displayName) {
    return { error: "Name is required." }
  }

  const supabase = await createClient()
  const row = {
    id: RESUME_PROFILE_ID,
    resume_photo_public_id: normalized.resumePhotoPublicId,
    display_name: normalized.displayName,
    headline: normalized.headline,
    about_text: normalized.aboutText,
    location: normalized.location,
    phone: normalized.phone,
    email: normalized.email,
    social_profiles: normalized.socialProfiles,
    education: normalized.education,
    certifications: normalized.certifications,
    skill_sets: normalized.skillSets,
    job_experience: normalized.jobExperience,
  }

  const { error } = await supabase.from("resume_profile").upsert(row, { onConflict: "id" })
  if (error) return { error: error.message }

  revalidatePublicSite()
  revalidatePath("/dashboard/about")
  return { success: true }
}

const RESUME_PHOTO_FOLDER =
  process.env.CLOUDINARY_RESUME_PHOTO_FOLDER?.trim() ?? "portfolio/resume"

export async function uploadResumePhotoAction(formData: FormData): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const file = formData.get("file")
  if (!file || !(file instanceof File)) {
    return { error: "Choose an image file." }
  }
  if (file.size === 0) {
    return { error: "Empty file." }
  }
  if (file.size > MAX_HERO_UPLOAD_BYTES) {
    return { error: "Image too large (max 5 MB)." }
  }
  if (!isAllowedImageUpload(file)) {
    return { error: "Use JPEG, PNG, WebP, or GIF." }
  }

  let buffer: Buffer
  try {
    buffer = Buffer.from(await file.arrayBuffer())
  } catch {
    return { error: "Could not read the file." }
  }

  let publicId: string
  let secureUrl: string
  try {
    const uploaded = await uploadImageBuffer(buffer, { folder: RESUME_PHOTO_FOLDER })
    publicId = uploaded.public_id
    secureUrl = uploaded.secure_url
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Cloudinary upload failed."
    return { error: msg }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("resume_profile")
    .update({ resume_photo_public_id: publicId })
    .eq("id", RESUME_PROFILE_ID)

  if (error) return { error: error.message }

  revalidatePublicSite()
  revalidatePath("/dashboard/about")
  return { success: true, publicId, secureUrl }
}

export async function clearResumePhotoAction(): Promise<ActionResult> {
  try {
    await guard()
  } catch {
    return { error: "Unauthorized." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("resume_profile")
    .update({ resume_photo_public_id: "" })
    .eq("id", RESUME_PROFILE_ID)

  if (error) return { error: error.message }

  revalidatePublicSite()
  revalidatePath("/dashboard/about")
  return { success: true }
}
