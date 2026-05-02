export type PageSeoFields = {
  metaTitle: string
  metaDescription: string
  ogImagePublicId: string
}

/** Hero-style intro block for `/projects` and `/blog` listing pages. */
export type ListingPageHeroCopy = {
  kicker: string
  title: string
  description: string
}

export type HomePageCopy = {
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
  calendlyDescription: string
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
}

export type SitePageSeo = {
  home: PageSeoFields
  projects: PageSeoFields
  blog: PageSeoFields
  about: PageSeoFields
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
  /** Editable home sections (from site_config.home_page). */
  homePage: HomePageCopy
  /** Per-route SEO + OG image public ids (from site_config). */
  pageSeo: SitePageSeo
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
