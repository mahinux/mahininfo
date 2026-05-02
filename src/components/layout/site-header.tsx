"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { MenuIcon } from "lucide-react"

import type { NavItem, SitePublic } from "@/lib/portfolio/types"
import { cloudinaryLogoUrl } from "@/lib/cloudinary"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

function navActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

type SiteHeaderProps = {
  site: SitePublic
  nav: NavItem[]
}

export function SiteHeader({ site, nav }: SiteHeaderProps) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const monogram = site.name.trim().charAt(0).toUpperCase() || "?"

  /** Contact is the header CTA; keep center nav from duplicating it. */
  const navMain = nav.filter((item) => item.href !== "/contact")

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    setMobileNavOpen(false)
  }, [pathname])

  const logoUrl = cloudinaryLogoUrl(site.logoPublicId || null, 36)

  const openMobileNav = useCallback(() => {
    setMobileNavOpen(true)
  }, [])

  /** Ignore the synthetic `click` right after a touch open (it can hit the new backdrop and close the sheet). */
  const touchMenuOpenedAt = useRef(0)

  const linkClass = (href: string) =>
    cn(
      "text-sm font-medium transition-colors hover:text-foreground",
      navActive(pathname, href) ? "text-foreground" : "text-muted-foreground"
    )

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b backdrop-blur-[12px] transition-[box-shadow,background-color,border-color] duration-300",
        scrolled
          ? "border-[color:var(--border-subtle)] bg-[rgba(255,255,255,0.72)] shadow-sm dark:bg-[color:oklch(0.2_0.03_285_/_0.78)]"
          : "border-border/80 bg-background/80 shadow-none dark:bg-background/85",
      )}
    >
      <div
        className={cn(
          "mx-auto grid h-14 max-w-6xl items-center gap-3 px-4 sm:gap-4 sm:px-6",
          "grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)_minmax(0,1fr)]",
        )}
      >
        <Link
          href="/"
          className="col-start-1 row-start-1 flex min-w-0 max-w-full items-center gap-2 justify-self-start font-semibold tracking-tight"
          aria-label={site.name}
        >
          {logoUrl ? (
            <span className="relative flex h-9 w-full max-w-[min(100%,220px)] items-center">
              <Image
                src={logoUrl}
                alt=""
                width={220}
                height={36}
                className="h-9 w-auto max-w-full object-contain object-left"
                priority
              />
              <span className="sr-only">{site.name}</span>
            </span>
          ) : (
            <>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs text-primary-foreground">
                {monogram}
              </span>
              <span className="min-w-0 truncate">{site.name}</span>
            </>
          )}
        </Link>

        <nav
          className="col-start-2 row-start-1 hidden min-w-0 flex-wrap items-center justify-center justify-self-stretch gap-x-4 gap-y-1 self-center md:flex lg:gap-x-6"
          aria-label="Main"
        >
          {navMain.map((item) => (
            <Link key={item.href} href={item.href} className={cn(linkClass(item.href), "shrink-0")}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="relative z-[60] col-start-2 row-start-1 flex items-center justify-end justify-self-end md:col-start-3 md:justify-self-end">
          <Button
            size="sm"
            className="hidden shadow-sm md:inline-flex"
            nativeButton={false}
            render={<Link href="/contact" />}
          >
            Contact
          </Button>

          {/*
            Touch: open on pointerdown + preventDefault so the follow-up “click” is not delivered
            (otherwise it often lands on the modal backdrop and closes the sheet instantly).
            Mouse / keyboard: use normal click.
          */}
          <button
            type="button"
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={mobileNavOpen}
            aria-controls="site-mobile-nav-sheet"
            className={cn(
              buttonVariants({ variant: "outline", size: "icon" }),
              "md:hidden size-11 shrink-0 cursor-pointer touch-manipulation border-border/80 shadow-none [-webkit-tap-highlight-color:transparent] [&_svg]:pointer-events-auto",
            )}
            onPointerDown={(e) => {
              if (e.pointerType !== "touch" && e.pointerType !== "pen") return
              if (e.button !== 0) return
              e.preventDefault()
              touchMenuOpenedAt.current = Date.now()
              openMobileNav()
            }}
            onClick={() => {
              const t = touchMenuOpenedAt.current
              if (t && Date.now() - t < 450) {
                touchMenuOpenedAt.current = 0
                return
              }
              openMobileNav()
            }}
          >
            <MenuIcon className="size-4" aria-hidden />
          </button>

          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen} modal>
            <SheetContent
              id="site-mobile-nav-sheet"
              side="center"
              className="flex min-h-0 flex-col overflow-hidden p-0"
              showCloseButton
            >
              <SheetHeader className="shrink-0 border-b border-border/60 px-4 pb-4 pr-14 pt-4">
                <SheetTitle>Menu</SheetTitle>
                <SheetDescription className="sr-only">
                  Site links and contact for {site.name}.
                </SheetDescription>
              </SheetHeader>
              <nav
                className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-y-contain px-3 py-4"
                aria-label="Mobile"
              >
                {navMain.map((item) => (
                  <SheetClose
                    key={item.href}
                    nativeButton={false}
                    render={
                      <Link
                        href={item.href}
                        className={cn(
                          "rounded-lg px-3 py-3 text-base font-medium transition-colors",
                          navActive(pathname, item.href)
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                        )}
                      />
                    }
                  >
                    {item.label}
                  </SheetClose>
                ))}
                <div className="mt-4 border-t border-border/60 pt-4">
                  <SheetClose
                    nativeButton={false}
                    render={
                      <Link
                        href="/contact"
                        className="flex w-full items-center justify-center rounded-lg bg-primary px-3 py-3 text-center text-base font-medium text-primary-foreground shadow-none transition-[filter,transform] active:translate-y-px"
                      />
                    }
                  >
                    Contact
                  </SheetClose>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
