import Link from "next/link"
import {
  Building2Icon,
  ExternalLinkIcon,
  FileTextIcon,
  FolderKanbanIcon,
  LayoutDashboardIcon,
  QuoteIcon,
  SettingsIcon,
  UserCircleIcon,
} from "lucide-react"

import { signOutAction } from "@/app/dashboard/actions"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboardIcon },
  { href: "/dashboard/site", label: "Site & footer", icon: SettingsIcon },
  { href: "/dashboard/seo", label: "SEO", icon: SettingsIcon },
  { href: "/dashboard/about", label: "About / resume", icon: UserCircleIcon },
  { href: "/dashboard/client-logos", label: "Client logos", icon: Building2Icon },
  { href: "/dashboard/testimonials", label: "Testimonials", icon: QuoteIcon },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanbanIcon },
  { href: "/dashboard/blog", label: "Blog", icon: FileTextIcon },
] as const

export function CmsShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-56 shrink-0 border-r border-[color:var(--border-subtle)] bg-[var(--surface-raised)]/60 p-4 md:flex md:flex-col dark:bg-[var(--surface-raised)]/35">
        <p className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Content
        </p>
        <nav className="mt-4 flex flex-col gap-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Button
              key={href}
              variant="ghost"
              className="justify-start gap-2"
              nativeButton={false}
              render={<Link href={href} />}
            >
              <Icon className="size-4 opacity-70" />
              {label}
            </Button>
          ))}
        </nav>
        <Separator className="my-4" />
        <Button
          variant="ghost"
          className="justify-start gap-2 text-muted-foreground"
          nativeButton={false}
          render={<Link href="/" />}
        >
          <ExternalLinkIcon className="size-4" />
          View site
        </Button>
        <form action={signOutAction} className="mt-auto pt-4">
          <Button type="submit" variant="outline" className="w-full">
            Sign out
          </Button>
        </form>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[color:var(--border-subtle)] bg-[var(--surface)]/90 px-4 py-3 backdrop-blur-sm md:hidden dark:bg-background/90">
          <span className="text-sm font-semibold">Dashboard</span>
          <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/" />}>
            Site
          </Button>
        </header>
        <nav aria-label="Dashboard navigation" className="flex flex-wrap gap-2 border-b p-3 md:hidden">{links.map(({ href, label }) => <Link key={href} href={href} className="rounded border px-3 py-2 text-sm">{label}</Link>)}</nav>
        <div className="flex-1 overflow-auto p-4 md:p-8">{children}</div>
      </div>
    </div>
  )
}
