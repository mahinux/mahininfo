import Image from "next/image"
import Link from "next/link"
import { ImageIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { cloudinaryFeaturedImageUrl } from "@/lib/cloudinary"
import type { BlogPost } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { formatDate } from "@/lib/format"

type Props = {
  post: BlogPost
  /** e.g. home cards show shorter meta line */
  metaVariant?: "default" | "compact"
  className?: string
  /** When set, post page back link targets this path (e.g. `/` from home, `/blog` from listing). */
  returnTo?: "/" | "/projects" | "/blog" | "/about"
}

export function BlogPostCard({ post, metaVariant = "default", className, returnTo }: Props) {
  const imgUrl = cloudinaryFeaturedImageUrl(post.featuredImagePublicId, "card")
  const postHref =
    returnTo != null
      ? `/blog/${post.slug}?returnTo=${encodeURIComponent(returnTo)}`
      : `/blog/${post.slug}`

  return (
    <Link href={postHref} className={cn("group block h-full focus-visible:outline-none", className)}>
      <Card className="h-full gap-0 overflow-hidden border border-[color:var(--border-subtle)] py-0 shadow-sm transition-[transform,box-shadow,background-color,border-color,ring-color,ring-width] duration-200 hover:-translate-y-1 hover:border-primary/55 hover:bg-[var(--surface-raised)] hover:shadow-lg hover:ring-2 hover:ring-primary/30 dark:hover:shadow-xl dark:hover:shadow-black/35">
        <div className="relative aspect-video w-full shrink-0 overflow-hidden border-b border-border/60 bg-muted">
          {imgUrl ? (
            <Image
              src={imgUrl}
              alt={`${post.title} — cover`}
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
        <CardContent className="p-6">
          {metaVariant === "compact" ? (
            <time
              dateTime={post.date}
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground"
            >
              <span>{formatDate(post.date)}</span>
              <span className="rounded-full border border-[color:var(--border-subtle)] bg-[var(--surface-raised)] px-2 py-0.5 text-[11px] font-medium normal-case tabular-nums tracking-normal text-muted-foreground">
                {post.readingMinutes} min
              </span>
            </time>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <time dateTime={post.date} className="text-xs font-medium text-muted-foreground">
                {formatDate(post.date)}
              </time>
              <Badge
                variant="outline"
                className="rounded-full border-[color:var(--border-subtle)] bg-[var(--surface-raised)] px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground"
              >
                {post.readingMinutes} min read
              </Badge>
            </div>
          )}
          <h2 className="mt-3 font-heading text-lg font-semibold leading-snug tracking-tight sm:text-xl">
            {post.title}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{post.excerpt}</p>
        </CardContent>
      </Card>
    </Link>
  )
}
