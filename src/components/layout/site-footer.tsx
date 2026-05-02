import Link from "next/link"

import type { NavItem, SitePublic } from "@/lib/portfolio/types"
import { Separator } from "@/components/ui/separator"

type SiteFooterProps = {
  site: SitePublic
  nav: NavItem[]
}

export function SiteFooter({ site, nav }: SiteFooterProps) {
  return (
    <footer className="relative z-10 border-t border-[color:var(--border-subtle)] bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-3">
            <p className="font-semibold tracking-tight">{site.name}</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{site.tagline}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-sm">
              <Link
                href={site.links.linkedin}
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn
              </Link>
              <Link
                href={site.links.github}
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </Link>
              <Link
                href={site.links.twitter}
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                X / Twitter
              </Link>
            </div>
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-2 text-sm" aria-label="Footer">
            {nav.map((item) => (
              <Link
                key={item.href}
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
