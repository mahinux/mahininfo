import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BlogArticleBody } from "@/components/blocks/blog-body"
import { Separator } from "@/components/ui/separator"
import { cloudinaryFeaturedImageUrl } from "@/lib/cloudinary"
import { normalizeReturnTo, returnToLabel } from "@/lib/nav-return"
import { ArticleAuthorProfile } from "@/components/blocks/article-author-profile"
import { ArticleShareButtons } from "@/components/blocks/article-share-buttons"
import { getBlogPostBySlug, getBlogPosts, getResumeProfile, getSiteAndNav } from "@/lib/portfolio/queries"
import { ogImagesFromPublicIds } from "@/lib/seo-metadata"
import { formatDate } from "@/lib/format"

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ returnTo?: string | string[] }>
}

export async function generateStaticParams() {
  const posts = await getBlogPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [post, { site }] = await Promise.all([getBlogPostBySlug(slug), getSiteAndNav()])
  if (!post) return { title: "Post" }
  const title = post.metaTitle.trim() || post.title
  const description = post.metaDescription.trim() || post.excerpt
  const og = ogImagesFromPublicIds(post.featuredImagePublicId, site.avatarPublicId)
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

export default async function BlogPostPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { returnTo: returnToRaw } = await searchParams
  const backHref = normalizeReturnTo(returnToRaw, "/blog")
  const backLabel = returnToLabel(backHref)

  const [post, { site }, resume] = await Promise.all([
    getBlogPostBySlug(slug),
    getSiteAndNav(),
    getResumeProfile(),
  ])
  if (!post) notFound()

  const heroUrl = cloudinaryFeaturedImageUrl(post.featuredImagePublicId, "hero")

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <Button
        variant="ghost"
        className="-ml-2 mb-10 gap-1 text-muted-foreground"
        nativeButton={false}
        render={<Link href={backHref} />}
      >
        <ArrowLeftIcon className="size-4" />
        {backLabel}
      </Button>

      {heroUrl ? (
        <div className="relative mb-10 aspect-[21/9] w-full overflow-hidden rounded-xl border border-border/60 bg-muted">
          <Image
            src={heroUrl}
            alt={`${post.title} — cover`}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      ) : null}

      <header>
        <div className="flex flex-wrap items-center gap-2">
          <time dateTime={post.date} className="text-sm text-muted-foreground">
            {formatDate(post.date)}
          </time>
          <Badge variant="secondary" className="font-normal">
            {post.readingMinutes} min read
          </Badge>
        </div>
        <h1 className="mt-4 font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-6 text-lg text-muted-foreground leading-relaxed">{post.excerpt}</p>
      </header>

      <div className="mt-8">
        <ArticleShareButtons
          sharePath={`/blog/${slug}`}
          title={post.title}
          description={post.excerpt}
        />
      </div>

      <Separator className="my-12" />

      <BlogArticleBody bodyHtml={post.bodyHtml} paragraphs={post.paragraphs} />

      <div className="my-10">
        <ArticleShareButtons
          sharePath={`/blog/${slug}`}
          title={post.title}
          description={post.excerpt}
        />
      </div>

      <Separator className="my-12" />

      <ArticleAuthorProfile site={site} resume={resume} />
    </article>
  )
}
