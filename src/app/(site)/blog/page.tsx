import type { Metadata } from "next"
import Link from "next/link"

import { BlogPagination } from "@/components/blocks/blog-pagination"
import { BlogPostCard } from "@/components/blocks/blog-post-card"
import { BlogSearchBar } from "@/components/blocks/blog-search-bar"
import { filterBlogPostsByQuery, sliceBlogListingPage } from "@/lib/blog-listing"
import { getBlogPosts, getSiteAndNav } from "@/lib/portfolio/queries"
import { ogImagesFromPublicIds } from "@/lib/seo-metadata"

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteAndNav()
  const seo = site.pageSeo.blog
  const title = seo.metaTitle.trim() || `Blog — ${site.name}`
  const description =
    seo.metaDescription.trim() || site.homePage.blogListing.description.slice(0, 320)
  const og = ogImagesFromPublicIds(seo.ogImagePublicId, site.avatarPublicId)
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      ...(og ? { images: og } : {}),
    },
  }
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
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-2xl rounded-xl bg-gradient-to-b from-[var(--surface)] via-[var(--surface-raised)] to-[var(--surface)] p-6 ring-1 ring-[color:var(--border-subtle)] sm:p-8">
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
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <li
              key={post.slug}
              className="animate-fade-in-up opacity-0 [animation-fill-mode:both]"
              style={{ animationDelay: `${Math.min(i, 14) * 50}ms` }}
            >
              <BlogPostCard post={post} metaVariant="default" returnTo="/blog" />
            </li>
          ))}
        </ul>
      )}

      <BlogPagination query={qRaw} page={page} totalPages={totalPages} total={total} />
    </div>
  )
}
