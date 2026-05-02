import Image from "next/image"
import Link from "next/link"
import { ArrowUpRightIcon, ImageIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { cloudinaryFeaturedImageUrl } from "@/lib/cloudinary"
import type { Project } from "@/lib/portfolio/types"

type ProjectCardProps = {
  project: Project
  /** When set, detail page back link targets this path (e.g. `/` from home, `/projects` from listing). */
  returnTo?: "/" | "/projects" | "/blog" | "/about"
}

export function ProjectCard({ project, returnTo }: ProjectCardProps) {
  const detailHref =
    returnTo != null
      ? `/projects/${project.slug}?returnTo=${encodeURIComponent(returnTo)}`
      : `/projects/${project.slug}`
  const featuredUrl = cloudinaryFeaturedImageUrl(project.featuredImagePublicId, "card")

  return (
    <Link href={detailHref} className="group block h-full focus-visible:outline-none">
      <Card className="h-full flex flex-col gap-0 overflow-hidden border border-[color:var(--border-subtle)] py-0 shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
        <div className="relative aspect-video w-full shrink-0 overflow-hidden border-b border-border/60 bg-muted">
          {featuredUrl ? (
            <Image
              src={featuredUrl}
              alt={`${project.title} — featured`}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div
              className="media-placeholder-shimmer flex h-full min-h-[120px] items-center justify-center bg-gradient-to-br from-muted to-muted/60"
              aria-hidden
            >
              <ImageIcon className="size-12 text-muted-foreground/35" />
            </div>
          )}
        </div>
        <CardHeader className="gap-2 pt-4 pb-3 sm:pt-5">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {project.year}
            </p>
            <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
          <h3 className="font-heading text-lg font-semibold leading-snug tracking-tight group-hover:text-primary">
            {project.title}
          </h3>
        </CardHeader>
        <CardContent className="flex-1 pb-4">
          <p className="text-sm text-muted-foreground leading-relaxed">{project.summary}</p>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2 border-t border-border/60 bg-muted/20 pt-4">
          {project.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="font-normal">
              {tag}
            </Badge>
          ))}
        </CardFooter>
      </Card>
    </Link>
  )
}
