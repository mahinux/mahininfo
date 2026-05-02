import type { Metadata } from "next"

import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { getSiteAndNav } from "@/lib/portfolio/queries"

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteAndNav()
  return {
    title: {
      default: `${site.name} — ${site.tagline}`,
      template: `%s — ${site.name}`,
    },
    description: site.description,
  }
}

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { site, nav } = await getSiteAndNav()

  return (
    <>
      <SiteHeader site={site} nav={nav} />
      <main className="relative z-10 flex-1">{children}</main>
      <SiteFooter site={site} nav={nav} />
    </>
  )
}
