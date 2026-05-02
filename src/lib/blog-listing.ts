import type { BlogPost } from "@/lib/portfolio/types"
import { stripHtmlToPlain } from "@/lib/html-utils"

export const BLOG_POSTS_PER_PAGE = 9

export function filterBlogPostsByQuery(posts: BlogPost[], rawQuery: string): BlogPost[] {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return posts

  return posts.filter((post) => {
    const inTitle = post.title.toLowerCase().includes(q)
    const inExcerpt = post.excerpt.toLowerCase().includes(q)
    const inSlug = post.slug.toLowerCase().includes(q)
    const bodyPlain = stripHtmlToPlain(post.bodyHtml || "").toLowerCase()
    const inBody = bodyPlain.includes(q)
    return inTitle || inExcerpt || inSlug || inBody
  })
}

export function blogListingHref(opts: { q?: string; page?: number }): string {
  const p = new URLSearchParams()
  const q = opts.q?.trim()
  if (q) p.set("q", q)
  if (opts.page && opts.page > 1) p.set("page", String(opts.page))
  const s = p.toString()
  return s ? `/blog?${s}` : "/blog"
}

export type BlogListingSlice = {
  posts: BlogPost[]
  page: number
  totalPages: number
  total: number
}

export function sliceBlogListingPage(
  filtered: BlogPost[],
  rawPage: string | string[] | undefined,
  perPage = BLOG_POSTS_PER_PAGE,
): BlogListingSlice {
  const parsed = Number.parseInt(Array.isArray(rawPage) ? (rawPage[0] ?? "1") : (rawPage ?? "1"), 10)
  const page = Number.isFinite(parsed) && parsed >= 1 ? parsed : 1
  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * perPage
  const posts = filtered.slice(start, start + perPage)
  return { posts, page: safePage, totalPages, total }
}
