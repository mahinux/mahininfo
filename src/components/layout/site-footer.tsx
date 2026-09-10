import Link from "next/link"

import { SocialIcon } from "@/components/layout/social-icon"
import type { NavItem, SitePublic } from "@/lib/portfolio/types"
import { pageLinksFrom, socialLinksFrom } from "@/lib/portfolio/navigation"
import { Separator } from "@/components/ui/separator"

type SiteFooterProps = {
  site: SitePublic
  nav: NavItem[]
}

export function SiteFooter({ site, nav }: SiteFooterProps) {
  const menu = pageLinksFrom(nav)
  const socials = socialLinksFrom(nav, site.links)

  return (
    <footer className="relative z-10 border-t border-[color:var(--border-subtle)] bg-muted/30">
      <div className="site-container py-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-3">
            <p className="font-semibold tracking-tight">{site.name}</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{site.tagline}</p>
            {socials.length > 0 && (
              <nav aria-label="Social links" className="-ml-2.5 flex flex-wrap items-center pt-1">
                {socials.map((item, index) => (
                  <a
                    key={`${item.href}-${index}`}
                    href={item.href}
                    aria-label={item.label}
                    title={item.label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-11 items-center justify-center rounded-sm text-muted-foreground transition-opacity hover:text-foreground hover:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    <SocialIcon name={item.icon!} />
                  </a>
                ))}
              </nav>
            )}
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-2 text-sm" aria-label="Footer">
            {menu.map((item, index) => (
              <Link
                key={`${item.href}-${index}`}
                href={item.href}
                className="text-muted-foreground hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <Separator className="my-8" />
        <p className="text-center text-xs text-muted-foreground md:text-left">
          © {new Date().getFullYear()} {site.name}. {site.footerNote}
        </p>
      </div>
    </footer>
  )
}
