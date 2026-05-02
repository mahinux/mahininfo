import { HomeSeoSettingsForm } from "@/components/dashboard/home-seo-settings-form"
import { SiteSettingsForm } from "@/components/dashboard/site-settings-form"
import { fallbackNav, fallbackSite } from "@/content/portfolio"
import { getCloudinaryCloudName } from "@/lib/cloudinary"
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
  nav_items: fallbackNav,
  home_page: fallbackSite.homePage,
  seo_home_title: fallbackSite.pageSeo.home.metaTitle,
  seo_home_description: fallbackSite.pageSeo.home.metaDescription,
  seo_home_og_public_id: fallbackSite.pageSeo.home.ogImagePublicId,
  seo_projects_title: fallbackSite.pageSeo.projects.metaTitle,
  seo_projects_description: fallbackSite.pageSeo.projects.metaDescription,
  seo_projects_og_public_id: fallbackSite.pageSeo.projects.ogImagePublicId,
  seo_blog_title: fallbackSite.pageSeo.blog.metaTitle,
  seo_blog_description: fallbackSite.pageSeo.blog.metaDescription,
  seo_blog_og_public_id: fallbackSite.pageSeo.blog.ogImagePublicId,
  seo_about_title: fallbackSite.pageSeo.about.metaTitle,
  seo_about_description: fallbackSite.pageSeo.about.metaDescription,
  seo_about_og_public_id: fallbackSite.pageSeo.about.ogImagePublicId,
}

export default async function DashboardSitePage() {
  const row = await fetchSiteConfigRow()
  const initial = row ?? defaults
  const cloudinaryCloudName = getCloudinaryCloudName()

  return (
    <div className="mx-auto max-w-3xl space-y-12">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Site & footer</h1>
        <p className="mt-2 text-muted-foreground">
          Header logo, site-wide Google Font, hero portrait, navigation JSON, contact email, social URLs,
          and footer copy.
        </p>
      </div>
      <SiteSettingsForm initial={initial} />

      <div className="border-t border-border pt-10">
        <h2 className="font-heading text-xl font-semibold tracking-tight">Home, listings &amp; SEO</h2>
        <p className="mt-2 text-muted-foreground">
          Home section copy, projects and blog listing page text, and per-route meta titles, descriptions,
          and Open Graph images.
        </p>
        <div className="mt-8">
          <HomeSeoSettingsForm initial={initial} cloudinaryCloudName={cloudinaryCloudName} />
        </div>
      </div>
    </div>
  )
}
