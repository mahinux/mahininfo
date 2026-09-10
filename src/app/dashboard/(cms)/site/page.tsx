import Link from "next/link"

import { HomeSeoSettingsForm } from "@/components/dashboard/home-seo-settings-form"
import { SiteSettingsForm } from "@/components/dashboard/site-settings-form"
import { fallbackNav, fallbackSite } from "@/content/portfolio"
import { SITE_CONFIG_ID } from "@/lib/portfolio/constants"
import { fetchSiteConfigRow, type SiteConfigRow } from "@/lib/portfolio/queries-admin"

const defaults: SiteConfigRow = {
  id: SITE_CONFIG_ID,
  name: fallbackSite.name,
  tagline: fallbackSite.tagline,
  description: fallbackSite.description,
  email: fallbackSite.email,
  linkedin_url: fallbackSite.links.linkedin,
  github_url: fallbackSite.links.github,
  twitter_url: fallbackSite.links.twitter,
  footer_note: fallbackSite.footerNote,
  avatar_public_id: fallbackSite.avatarPublicId,
  logo_public_id: fallbackSite.logoPublicId,
  google_font_family: fallbackSite.googleFontFamily,
  theme_color: fallbackSite.themeColor,
  favicon_public_id: fallbackSite.faviconPublicId,
  nav_items: fallbackNav,
  home_page: fallbackSite.homePage,
}

export default async function DashboardSitePage() {
  const row = await fetchSiteConfigRow()
  const initial = row ?? defaults

  return (
    <div className="mx-auto max-w-3xl space-y-12">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Site & footer</h1>
        <p className="mt-2 text-muted-foreground">
          Header logo, favicon, theme color, site-wide Google Font, hero portrait, menu items and social icons,
          contact email, social URLs, and footer copy.
        </p>
      </div>
      <SiteSettingsForm initial={initial} />

      <div className="border-t border-border pt-10">
        <h2 className="font-heading text-xl font-semibold tracking-tight">Home &amp; listings</h2>
        <p className="mt-2 text-muted-foreground">
          Home section copy and the projects/blog listing page text. Per-page meta titles, descriptions,
          social previews, and tracking scripts live under{" "}
          <Link href="/dashboard/seo" className="underline">
            SEO
          </Link>
          .
        </p>
        <div className="mt-8">
          <HomeSeoSettingsForm initial={initial} />
        </div>
      </div>
    </div>
  )
}
