"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { SocialIcon } from "@/components/layout/social-icon"

import type { NavItem, SitePublic } from "@/lib/portfolio/types"
import { HEADER_MENU_LIMIT, pageLinksFrom, socialLinksFrom } from "@/lib/portfolio/navigation"
import { cloudinaryLogoUrl } from "@/lib/cloudinary"


export function SiteHeader({ site, nav }: { site: SitePublic; nav: NavItem[] }) {
  const pathname = usePathname()
  const logoUrl = cloudinaryLogoUrl(site.logoPublicId || null, 36)
  const menu = pageLinksFrom(nav).slice(0, HEADER_MENU_LIMIT)
  const socials = socialLinksFrom(nav, site.links)

  const socialLinks = socials.map((item, index) => {
    return (
      <a key={`${item.href}-${index}`} href={item.href} aria-label={item.label} title={item.label}
        target="_blank" rel="noopener noreferrer"
        className="inline-flex size-11 items-center justify-center rounded-sm transition-opacity hover:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4">
        <SocialIcon name={item.icon!} />
      </a>
    )
  })

  return (
    <header className="relative z-20 bg-transparent">
      <div className="site-container flex min-h-20 flex-col items-start gap-4 py-5 md:flex-row md:items-center md:justify-between md:gap-6">
        <Link href="/" aria-label={site.name} className="min-w-0 shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4">
          {logoUrl ? (
            <Image src={logoUrl} alt={site.name} width={180} height={40} className="h-10 w-auto max-w-[180px] object-contain object-left" />
          ) : (
            <span className="font-[cursive] text-3xl italic tracking-tight">{site.name}</span>
          )}
        </Link>
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-4 gap-y-1 md:justify-end">
          <nav aria-label="Main" className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {menu.map((item, index) => (
              <Link key={`${item.href}-${index}`} href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="inline-flex min-h-11 items-center break-words text-base font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4">
                {item.label}
              </Link>
            ))}
          </nav>
          {socials.length > 0 && <nav aria-label="Social links" className="flex flex-wrap items-center">{socialLinks}</nav>}
        </div>
      </div>
    </header>
  )
}
