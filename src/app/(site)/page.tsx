import type { Metadata } from "next"
import Link from "next/link"
import { unstable_noStore as noStore } from "next/cache"
import { ArrowRightIcon, SparklesIcon } from "lucide-react"

import { ClientLogosMarquee } from "@/components/blocks/client-logos-marquee"
import { TestimonialsSection } from "@/components/blocks/testimonials-section"
import { CalendlyInlineEmbed } from "@/components/blocks/calendly-inline-embed"
import { BlogPostCard } from "@/components/blocks/blog-post-card"
import { HeroProfileAvatar } from "@/components/blocks/hero-profile-avatar"
import { ProjectCard } from "@/components/blocks/project-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { resolveHeroProfilePublicId } from "@/lib/cloudinary"
import { resolvedHeroIntro } from "@/lib/portfolio/home-page"
import { getBlogPosts, getClientLogos, getProjects, getSiteAndNav, getTestimonials } from "@/lib/portfolio/queries"
import { ogImagesFromPublicIds } from "@/lib/seo-metadata"

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteAndNav()
  const seo = site.pageSeo.home
  const title = seo.metaTitle.trim() || site.name
  const description =
    seo.metaDescription.trim() || resolvedHeroIntro(site).slice(0, 320) || site.tagline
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

export default async function HomePage() {
  noStore()

  const [{ site }, projects, posts, clientLogos, testimonials] = await Promise.all([
    getSiteAndNav(),
    getProjects(),
    getBlogPosts(),
    getClientLogos(),
    getTestimonials(),
  ])

  const featured = projects.slice(0, 3)
  const latestPosts = posts.slice(0, 3)
  const clientLogosStrip = clientLogos.filter((l) => l.logoPublicId.trim())
  const heroPublicId = resolveHeroProfilePublicId(site.avatarPublicId)
  const hp = site.homePage
  const heroIntro = resolvedHeroIntro(site)

  return (
    <>
      <section className="relative overflow-hidden border-b border-border/80">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-[0.35]" aria-hidden />
        <div className="hero-glow pointer-events-none absolute -top-24 left-1/2 size-[520px] -translate-x-1/2 rounded-full blur-3xl" aria-hidden />
        <div
          className="pointer-events-none absolute -left-[18%] top-[18%] size-[min(420px,55vw)] rounded-full bg-primary/15 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-[12%] top-[28%] size-[min(380px,50vw)] rounded-full bg-indigo-500/12 blur-3xl dark:bg-indigo-400/10"
          aria-hidden
        />
        <div className="relative z-[1] mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1fr_auto] lg:gap-16 lg:py-32">
          <div className="order-2 min-w-0 lg:order-1">
            <Badge
              variant="secondary"
              className="animate-fade-in-up mb-6 gap-1.5 border border-primary/40 bg-gradient-to-r from-secondary via-secondary to-secondary/90 font-normal shadow-[0_0_0_1px_rgba(108,71,255,0.22),0_0_20px_var(--accent-glow),0_0_44px_rgba(108,71,255,0.1)] backdrop-blur-[2px] transition-[box-shadow,border-color] duration-300 [animation-delay:0ms] hover:border-primary/55 hover:shadow-[0_0_0_1px_rgba(108,71,255,0.35),0_0_26px_var(--accent-glow),0_0_52px_rgba(108,71,255,0.14)] dark:border-primary/50 dark:shadow-[0_0_0_1px_rgba(167,139,250,0.35),0_0_24px_rgba(167,139,250,0.2),0_0_48px_rgba(139,92,246,0.12)] dark:hover:border-primary/65 dark:hover:shadow-[0_0_0_1px_rgba(192,167,255,0.45),0_0_30px_rgba(167,139,250,0.28),0_0_56px_rgba(139,92,246,0.16)]"
            >
              <SparklesIcon className="size-3.5" aria-hidden />
              {hp.heroBadge}
            </Badge>
            <h1 className="animate-fade-in-up max-w-3xl font-heading text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl [animation-delay:90ms]">
              {hp.heroHeadingLead}{" "}
              <span className="bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent dark:from-primary dark:to-violet-400">
                {hp.heroHeadingHighlight}
              </span>
            </h1>
            <p className="animate-fade-in-up mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed sm:text-xl [animation-delay:160ms]">
              {heroIntro}
            </p>
            <div className="animate-fade-in-up mt-10 flex flex-wrap gap-3 [animation-delay:220ms]">
              <Button
                nativeButton={false}
                render={<Link href="/projects" />}
                size="lg"
                className="bg-gradient-to-r from-primary to-indigo-600 text-primary-foreground shadow-sm transition-[box-shadow,transform] duration-200 hover:shadow-[0_0_26px_var(--accent-glow)] hover:brightness-[1.03] active:translate-y-px dark:to-indigo-500"
              >
                View projects
                <ArrowRightIcon className="size-4" data-icon="inline-end" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                nativeButton={false}
                render={<Link href="/blog" />}
              >
                Read the blog
              </Button>
            </div>
          </div>
          <div className="order-1 flex justify-center lg:order-2 lg:justify-end lg:pr-2">
            <HeroProfileAvatar name={site.name} publicId={heroPublicId} />
          </div>
        </div>
      </section>

      {clientLogosStrip.length > 0 ? (
        <ClientLogosMarquee
          logos={clientLogosStrip}
          title={hp.clientLogosTitle}
          description={hp.clientLogosDescription}
        />
      ) : null}

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight">{hp.selectedWorkTitle}</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">{hp.selectedWorkDescription}</p>
          </div>
          <Button
            variant="ghost"
            className="self-start gap-1 sm:self-auto"
            nativeButton={false}
            render={<Link href="/projects" />}
          >
            All projects
            <ArrowRightIcon className="size-4" />
          </Button>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((project, i) => (
            <div
              key={project.slug}
              className="animate-fade-in-up opacity-0 [animation-fill-mode:both]"
              style={{ animationDelay: `${Math.min(i, 12) * 60}ms` }}
            >
              <ProjectCard project={project} returnTo="/" />
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border/80 bg-muted/25">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight">{hp.writingTitle}</h2>
              <p className="mt-2 max-w-xl text-muted-foreground">{hp.writingDescription}</p>
            </div>
            <Button
              variant="ghost"
              className="self-start gap-1 sm:self-auto"
              nativeButton={false}
              render={<Link href="/blog" />}
            >
              Archive
              <ArrowRightIcon className="size-4" />
            </Button>
          </div>
          <ul className="mt-10 grid gap-4 lg:grid-cols-3">
            {latestPosts.map((post, i) => (
              <li
                key={post.slug}
                className="animate-fade-in-up opacity-0 [animation-fill-mode:both]"
                style={{ animationDelay: `${Math.min(i, 12) * 55}ms` }}
              >
                <BlogPostCard post={post} metaVariant="compact" returnTo="/" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {testimonials.length > 0 ? (
        <TestimonialsSection
          testimonials={testimonials}
          title={hp.testimonialsTitle}
          description={hp.testimonialsDescription}
        />
      ) : null}

      <section className="mx-auto min-w-0 max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="min-w-0 rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-violet-500/5 p-4 ring-1 ring-[color:var(--border-subtle)] sm:p-8 lg:p-10">
          <h2 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">{hp.calendlyTitle}</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">{hp.calendlyDescription}</p>
          <CalendlyInlineEmbed />
        </div>
      </section>
    </>
  )
}
