import type { HomePageCopy, ListingPageHeroCopy, SitePublic } from "@/lib/portfolio/types"
import { readSeoPages, readStringMap } from "@/lib/seo-fields"

const defaultProjectsListing: ListingPageHeroCopy = {
  kicker: "Projects",
  title: "Work at the intersection of UX and AI",
  description:
    "Case studies span onboarding, internal tooling, search, and design infrastructure. Edit entries in the dashboard—they sync from Supabase—or adjust fallbacks in src/content/portfolio.ts when env vars are not set.",
}

const defaultBlogListing: ListingPageHeroCopy = {
  kicker: "Blog",
  title: "Notes on building with AI",
  description:
    "Essays on feedback loops, failure modes, and how designers can ship—not just specify—when products rely on models.",
}

export const defaultHomePageCopy: HomePageCopy = {
  seoPages: {},
  imageAlts: {},
  meetingEmbedCode: "https://calendly.com/mahintekx/30min",
  headScripts: "",
  heroTitle: "Hi, I'm Mahin, a product designer and builder.",
  heroContactText: "Interested in working together? Reach out at",
  heroBadge: "UX → AI products",
  heroHeadingLead: "Designing and shipping",
  heroHeadingHighlight: "intelligent interfaces",
  heroIntro: "",
  selectedWorkTitle: "Selected work",
  selectedWorkDescription:
    "Product UX, AI workflows, and systems that scale from prototype to production.",
  writingTitle: "Writing",
  writingDescription:
    "Notes on building with models, design craft, and shipping with small teams.",
  calendlyTitle: "Book a 30-minute intro call",
  calendlyDescription:
    "Open to collaborations, advisory, and hands-on product work—especially where design and implementation meet. Pick a time in the calendar below.",
  projectsListing: defaultProjectsListing,
  blogListing: defaultBlogListing,
  clientLogosTitle: "Trusted collaborators",
  clientLogosDescription: "",
  testimonialsTitle: "What clients say",
  testimonialsDescription: "",
}

function pickStr(v: unknown): string {
  return typeof v === "string" ? v : ""
}

function parseListingHero(raw: unknown, defaults: ListingPageHeroCopy): ListingPageHeroCopy {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {}
  return {
    kicker: pickStr(o.kicker) || defaults.kicker,
    title: pickStr(o.title) || defaults.title,
    description: pickStr(o.description) || defaults.description,
  }
}

/** Merge DB JSON partial with defaults. */
export function parseHomePageJson(raw: unknown): HomePageCopy {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {}
  const d = defaultHomePageCopy
  return {
    seoPages: readSeoPages(o.seoPages),
    imageAlts: readStringMap(o.imageAlts),
    heroBadge: pickStr(o.heroBadge) || d.heroBadge,
    heroTitle: typeof o.heroTitle === "string" ? o.heroTitle : [pickStr(o.heroHeadingLead), pickStr(o.heroHeadingHighlight)].filter(Boolean).join(" ") || d.heroTitle,
    heroContactText: typeof o.heroContactText === "string" ? o.heroContactText : d.heroContactText,
    heroHeadingLead: pickStr(o.heroHeadingLead) || d.heroHeadingLead,
    heroHeadingHighlight: pickStr(o.heroHeadingHighlight) || d.heroHeadingHighlight,
    heroIntro: pickStr(o.heroIntro),
    selectedWorkTitle: pickStr(o.selectedWorkTitle) || d.selectedWorkTitle,
    selectedWorkDescription: pickStr(o.selectedWorkDescription) || d.selectedWorkDescription,
    writingTitle: pickStr(o.writingTitle) || d.writingTitle,
    writingDescription: pickStr(o.writingDescription) || d.writingDescription,
    calendlyTitle: pickStr(o.calendlyTitle) || d.calendlyTitle,
    meetingEmbedCode: typeof o.meetingEmbedCode === "string" ? o.meetingEmbedCode : d.meetingEmbedCode,
    headScripts: typeof o.headScripts === "string" ? o.headScripts : d.headScripts,
    calendlyDescription: pickStr(o.calendlyDescription) || d.calendlyDescription,
    projectsListing: parseListingHero(o.projectsListing, d.projectsListing),
    blogListing: parseListingHero(o.blogListing, d.blogListing),
    clientLogosTitle: pickStr(o.clientLogosTitle) || d.clientLogosTitle,
    clientLogosDescription: pickStr(o.clientLogosDescription),
    testimonialsTitle: pickStr(o.testimonialsTitle) || d.testimonialsTitle,
    testimonialsDescription: pickStr(o.testimonialsDescription),
  }
}

/** Hero intro shown on home: custom field or site-wide description. */
export function resolvedHeroIntro(site: SitePublic): string {
  const custom = site.homePage.heroIntro.trim()
  if (custom) return custom
  return site.description
}
