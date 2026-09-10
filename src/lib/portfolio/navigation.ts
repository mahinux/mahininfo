import type { NavItem, SitePublic } from "@/lib/portfolio/types"

export const HEADER_MENU_LIMIT = 3

export const navigationIcons = ["linkedin", "dribbble", "github", "twitter", "instagram", "website"] as const

export function isNavigationHref(value: string): boolean {
  return /^\/(?![\/\\])[^\s\\]*$/.test(value) || /^#[^\s]*$/.test(value) || /^https?:\/\/[^\s]+$/i.test(value)
}

/** Nav items with an icon are social links; everything else is a page link. */
export function pageLinksFrom(nav: NavItem[]): NavItem[] {
  return nav.filter((item) => !item.icon)
}

/** Icon-tagged nav items, plus legacy `site.links.*` fields as a fallback for platforms not already in nav. */
export function socialLinksFrom(nav: NavItem[], links: SitePublic["links"]): NavItem[] {
  const socials = nav.filter((item) => item.icon)
  for (const platform of ["linkedin", "github", "twitter"] as const) {
    const href = links[platform]?.trim()
    if (href && isNavigationHref(href) && !socials.some((item) => item.icon === platform)) {
      socials.push({
        href,
        label: platform === "twitter" ? "X" : platform === "linkedin" ? "LinkedIn" : "GitHub",
        icon: platform,
      })
    }
  }
  return socials
}

export function parseNavigation(raw: unknown): NavItem[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((item) => {
    if (!item || typeof item !== "object" || typeof item.href !== "string" || typeof item.label !== "string") return []
    const href = item.href.trim()
    const label = item.label.trim()
    if (!label || !isNavigationHref(href)) return []
    const icon = navigationIcons.find((icon) => icon === item.icon)
    return [{ href, label, ...(icon ? { icon } : {}) }]
  })
}
