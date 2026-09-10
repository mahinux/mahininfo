import type { Metadata } from "next"
import Link from "next/link"

import { BlogPagination } from "@/components/blocks/blog-pagination"
import { BlogListItem } from "@/components/blocks/blog-list-item"
import { BlogSearchBar } from "@/components/blocks/blog-search-bar"
import { filterBlogPostsByQuery, sliceBlogListingPage } from "@/lib/blog-listing"
import { getBlogPosts, getSiteAndNav } from "@/lib/portfolio/queries"
import { pageMetadata } from "@/lib/page-metadata"

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteAndNav()
  const title = `Blog — ${site.name}`
  const description = site.homePage.blogListing.description.slice(0, 320)
  return pageMetadata("/blog", { title, description, image: site.avatarPublicId })
}

type Props = {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>
}

function firstSearchParam(v: string | string[] | undefined): string {
  if (v === undefined) return ""
  return (Array.isArray(v) ? v[0] : v) ?? ""
}

export default async function BlogPage({ searchParams }: Props) {
  const sp = await searchParams
  const qRaw = firstSearchParam(sp.q)
  const pageRaw =
    typeof sp.page === "string" ? sp.page : Array.isArray(sp.page) ? sp.page[0] : undefined

  const [{ site }, allPosts] = await Promise.all([getSiteAndNav(), getBlogPosts()])
  const hero = site.homePage.blogListing

  const filtered = filterBlogPostsByQuery(allPosts, qRaw)
  const { posts, page, totalPages, total } = sliceBlogListingPage(filtered, pageRaw)

  return (
    <div className="site-container py-14 sm:py-20">
      <div className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-wider text-primary">{hero.kicker}</p>
        <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight sm:text-5xl">{hero.title}</h1>
        <p className="mt-6 text-lg text-muted-foreground leading-relaxed">{hero.description}</p>
      </div>

      <BlogSearchBar initialQuery={qRaw} />

      {posts.length === 0 ? (
        <p className="mt-10 text-center text-muted-foreground sm:text-left">
          No posts match your search. Try different keywords or{" "}
          <Link href="/blog" className="font-medium text-primary underline-offset-4 hover:underline">
            clear the filter
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-10">
          {posts.map((post, i) => (
            <li
              key={post.slug}
              className="animate-fade-in-up py-6 opacity-0 first:pt-0 [animation-fill-mode:both]"
              style={{ animationDelay: `${Math.min(i, 14) * 50}ms` }}
            >
              <BlogListItem post={post} returnTo="/blog" />
            </li>
          ))}
        </ul>
      )}

      <BlogPagination query={qRaw} page={page} totalPages={totalPages} total={total} />
    </div>
  )
}
