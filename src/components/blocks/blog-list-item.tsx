import Link from "next/link"

import type { BlogPost } from "@/lib/portfolio/types"
import { Separator } from "@/components/ui/separator"
import { formatDate } from "@/lib/format"

type Props = {
  post: BlogPost
  /** When set, post page back link targets this path (e.g. `/` from home, `/blog` from listing). */
  returnTo?: "/" | "/projects" | "/blog" | "/about"
}

export function BlogListItem({ post, returnTo }: Props) {
  const postHref = returnTo != null ? `/blog/${post.slug}?returnTo=${encodeURIComponent(returnTo)}` : `/blog/${post.slug}`

  return (
    <Link href={postHref} className="group block focus-visible:outline-none">
      <h2 className="font-heading text-xl font-semibold tracking-tight group-hover:text-primary sm:text-2xl">
        {post.title}
      </h2>
      <Separator className="mt-3 mb-4 transition-colors group-hover:bg-primary/40" />
      <time dateTime={post.date} className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {formatDate(post.date)}
      </time>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed sm:text-base">{post.excerpt}</p>
    </Link>
  )
}
