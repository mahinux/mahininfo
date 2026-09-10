import type { SeoFields } from "@/lib/seo-fields"

/** Hero-style intro block for `/projects` and `/blog` listing pages. */
export type ListingPageHeroCopy = {
  kicker: string
  title: string
  description: string
}

export type HomePageCopy = {
  seoPages: Record<string, SeoFields>
  imageAlts: Record<string, string>
  heroTitle: string
  heroContactText: string
  heroBadge: string
  heroHeadingLead: string
  heroHeadingHighlight: string
  /** When empty, public home uses `site.description` for the hero paragraph. */
  heroIntro: string
  selectedWorkTitle: string
  selectedWorkDescription: string
  writingTitle: string
  writingDescription: string
  calendlyTitle: string
  meetingEmbedCode: string
  calendlyDescription: string
  /** Raw <script> tags injected before </head> on every page (Google Analytics, GTM, tracking pixels). */
  headScripts: string
  projectsListing: ListingPageHeroCopy
  blogListing: ListingPageHeroCopy
  /** Homepage “client logos” strip heading (empty = use built-in default). */
  clientLogosTitle: string
  /** Optional subtitle under the heading. */
  clientLogosDescription: string
  /** Homepage testimonials block heading. */
  testimonialsTitle: string
  testimonialsDescription: string
}

export type NavItem = {
  href: string
  label: string
  icon?: "linkedin" | "dribbble" | "github" | "twitter" | "instagram" | "website"
}

export type SitePublic = {
  name: string
  tagline: string
  description: string
  email: string
  links: {
    linkedin: string
    github: string
    twitter: string
  }
  footerNote: string
  /** Cloudinary public_id for hero portrait (e.g. folder/avatar). */
  avatarPublicId: string
  /** Header logo; when set, header shows logo instead of monogram + site name. */
  logoPublicId: string
  /** Google Font family for the whole site (empty = Geist from next/font). */
  googleFontFamily: string
  /** Custom hex theme color (e.g. `#6d28d9`); empty = default violet. */
  themeColor: string
  /** Cloudinary public_id for the browser tab icon; empty = default favicon.ico. */
  faviconPublicId: string
  /** Editable home sections (from site_config.home_page). */
  homePage: HomePageCopy
}

export type Project = {
  slug: string
  title: string
  /** Plain-text fallback for cards / meta (stripped from rich HTML on save). */
  summary: string
  /** Rich HTML (TipTap) shown on the project detail page. */
  summaryHtml: string
  tags: string[]
  year: string
  href?: string
  /** Cloudinary public_id for card / listing image (optional). */
  featuredImagePublicId: string
  /** Optional SEO title; falls back to `title` when empty. */
  metaTitle: string
  /** Optional SEO description; falls back to plain `summary` when empty. */
  metaDescription: string
}

/** Customer testimonial card on the home page. */
export type Testimonial = {
  id: string
  quote: string
  authorName: string
  authorTitle: string
  /** Cloudinary public_id for circular author photo (optional). */
  authorAvatarPublicId: string
  sortOrder: number
}

/** Partner / employer logo row for the homepage marquee. */
export type ClientLogo = {
  id: string
  companyName: string
  websiteUrl: string
  logoPublicId: string
  sortOrder: number
}

export type BlogPost = {
  slug: string
  title: string
  date: string
  excerpt: string
  readingMinutes: number
  paragraphs: string[]
  /** Rich HTML article body (TipTap). When empty, `paragraphs` is used. */
  bodyHtml: string
  /** Cloudinary public_id for listing / OG image (optional). */
  featuredImagePublicId: string
  /** Optional SEO title; falls back to `title` when empty. */
  metaTitle: string
  /** Optional SEO description; falls back to `excerpt` when empty. */
  metaDescription: string
}
