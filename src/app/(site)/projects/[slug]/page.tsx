import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, ArrowUpRightIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RichHtmlContent } from "@/components/blocks/rich-html-content"
import { Separator } from "@/components/ui/separator"
import { cloudinaryFeaturedImageUrl } from "@/lib/cloudinary"
import { stripHtmlToPlain } from "@/lib/html-utils"
import { normalizeReturnTo, returnToLabel } from "@/lib/nav-return"
import { ArticleAuthorProfile } from "@/components/blocks/article-author-profile"
import { ArticleShareButtons } from "@/components/blocks/article-share-buttons"
import { getProjectBySlug, getProjects, getResumeProfile, getSiteAndNav } from "@/lib/portfolio/queries"
import { ogImagesFromPublicIds } from "@/lib/seo-metadata"

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ returnTo?: string | string[] }>
}

export async function generateStaticParams() {
  const projects = await getProjects()
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [project, { site }] = await Promise.all([getProjectBySlug(slug), getSiteAndNav()])
  if (!project) return { title: "Project" }
  const title = project.metaTitle.trim() || project.title
  const desc =
    project.metaDescription.trim() ||
    stripHtmlToPlain(project.summaryHtml || "").slice(0, 280) ||
    project.summary
  const og = ogImagesFromPublicIds(project.featuredImagePublicId, site.avatarPublicId)
  return {
    title,
    description: desc,
    openGraph: {
      title,
      description: desc,
      ...(og ? { images: og } : {}),
    },
  }
}

export default async function ProjectDetailPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { returnTo: returnToRaw } = await searchParams
  const backHref = normalizeReturnTo(returnToRaw, "/projects")
  const backLabel = returnToLabel(backHref)

  const [project, { site }, resume] = await Promise.all([
    getProjectBySlug(slug),
    getSiteAndNav(),
    getResumeProfile(),
  ])
  if (!project) notFound()

  const heroUrl = cloudinaryFeaturedImageUrl(project.featuredImagePublicId, "hero")
  const rawHref = project.href?.trim()
  const externalHref =
    rawHref && rawHref !== "#" && /^https?:\/\//i.test(rawHref) ? rawHref : null
  const shareDescription =
    stripHtmlToPlain(project.summaryHtml || "").slice(0, 220) || project.summary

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
            alt={`${project.title} — featured`}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      ) : (
        <div className="relative mb-10 flex aspect-[21/9] w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-border/60 bg-muted/40">
          <p className="text-sm text-muted-foreground">No featured image yet — add one in the dashboard.</p>
        </div>
      )}

      <header>
        <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">{project.year}</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          {project.title}
        </h1>
        {project.summaryHtml?.trim() ? (
          <div className="mt-6 text-lg text-muted-foreground leading-relaxed [&_.rich-html]:text-lg [&_.rich-html]:text-muted-foreground">
            <RichHtmlContent
              html={project.summaryHtml}
              className="rich-html max-w-none [&_img]:mx-auto [&_img]:my-4 [&_img]:max-h-[400px] [&_img]:max-w-full [&_img]:rounded-lg [&_img]:border [&_img]:border-border/60 [&_p]:my-3 [&_a]:text-primary"
            />
          </div>
        ) : (
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed">{project.summary}</p>
        )}
        {externalHref ? (
          <Button className="mt-8 gap-1.5" nativeButton={false} render={<a href={externalHref} target="_blank" rel="noopener noreferrer" />}>
            Visit live
            <ArrowUpRightIcon className="size-4" />
          </Button>
        ) : null}
      </header>

      <div className="mt-8">
        <ArticleShareButtons
          sharePath={`/projects/${slug}`}
          title={project.title}
          description={shareDescription}
        />
      </div>

      <Separator className="my-12" />

      <div className="flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <Badge key={tag} variant="secondary" className="font-normal">
            {tag}
          </Badge>
        ))}
      </div>

      <div className="my-10">
        <ArticleShareButtons
          sharePath={`/projects/${slug}`}
          title={project.title}
          description={shareDescription}
        />
      </div>

      <Separator className="my-12" />

      <ArticleAuthorProfile site={site} resume={resume} />
    </article>
  )
}
