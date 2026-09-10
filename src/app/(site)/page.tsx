import type { Metadata } from "next"
import Link from "next/link"
import { unstable_noStore as noStore } from "next/cache"
import { ArrowRightIcon } from "lucide-react"

import { ClientLogosMarquee } from "@/components/blocks/client-logos-marquee"
import { MeetingBookingCard } from "@/components/blocks/meeting-booking-card"

import { HeroProfileAvatar } from "@/components/blocks/hero-profile-avatar"
import { ProjectCard } from "@/components/blocks/project-card"
import { Button } from "@/components/ui/button"
import { resolveHeroProfilePublicId } from "@/lib/cloudinary"
import { resolvedHeroIntro } from "@/lib/portfolio/home-page"
import { getBlogPosts, getClientLogos, getProjects, getSiteAndNav } from "@/lib/portfolio/queries"
import { pageMetadata } from "@/lib/page-metadata"

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteAndNav()
  const title = site.name
  const description = resolvedHeroIntro(site).slice(0, 320) || site.tagline
  return pageMetadata("/", { title, description, image: site.avatarPublicId })
}

export default async function HomePage() {
  noStore()

  const [{ site }, projects, posts, clientLogos] = await Promise.all([
    getSiteAndNav(),
    getProjects(),
    getBlogPosts(),
    getClientLogos(),
  ])

  const featured = projects.slice(0, 6)
  const latestPosts = posts.slice(0, 6)
  const clientLogosStrip = clientLogos.filter((l) => l.logoPublicId.trim())
  const heroPublicId = resolveHeroProfilePublicId(site.avatarPublicId)
  const hp = site.homePage
  const heroIntro = resolvedHeroIntro(site)

  return (
    <>
      <section className="relative overflow-hidden bg-transparent">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-[0.18] [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="site-container relative pb-20 pt-20 sm:pb-24 sm:pt-[150px]">
          <HeroProfileAvatar name={site.name} publicId={heroPublicId} />
          <h1 className="mt-6 text-xl font-semibold leading-relaxed tracking-[-0.015em]">{hp.heroTitle}</h1>
          <p className="mt-6 whitespace-pre-line text-lg leading-[1.65] sm:text-xl">{heroIntro}</p>
          {hp.heroContactText && (
            <p className="mt-6 whitespace-pre-line text-lg leading-[1.65] sm:text-xl">
              {hp.heroContactText}{" "}
              {site.email && <a href={`mailto:${site.email}`} className="underline decoration-2 underline-offset-4 hover:opacity-60">{site.email}</a>}
            </p>
          )}
        </div>
      </section>
      {clientLogosStrip.length > 0 ? (
        <ClientLogosMarquee
          logos={clientLogosStrip}
          title={hp.clientLogosTitle}
          description={hp.clientLogosDescription}
        />
      ) : null}

      <section className="site-container py-10 sm:py-14">
        <h2 className="font-heading text-2xl font-semibold tracking-tight">{hp.selectedWorkTitle}</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {featured.map((project) => (
            <ProjectCard key={project.slug} project={project} returnTo="/" titleOnly />
          ))}
        </div>
        <Button
          variant="ghost"
          className="mt-8 h-auto gap-1.5 border-0 bg-transparent p-0 text-base font-medium underline decoration-2 underline-offset-4 hover:bg-transparent hover:opacity-60"
          nativeButton={false}
          render={<Link href="/projects" aria-label="View more projects" />}
        >
          View More
          <ArrowRightIcon className="size-4" aria-hidden />
        </Button>
      </section>

      <section className="site-container py-10 sm:py-14">
        <h2 className="font-heading text-2xl font-semibold tracking-tight">{hp.writingTitle}</h2>
        <ul className="mt-8 space-y-4">
          {latestPosts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/blog/${post.slug}?returnTo=${encodeURIComponent("/")}`}
                className="inline-block py-1 text-lg font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {post.title}
              </Link>
            </li>
          ))}
        </ul>
        <Button
          variant="ghost"
          className="mt-8 h-auto gap-1.5 border-0 bg-transparent p-0 text-base font-medium underline decoration-2 underline-offset-4 hover:bg-transparent hover:opacity-60"
          nativeButton={false}
          render={<Link href="/blog" aria-label="View more blog posts" />}
        >
          View More
          <ArrowRightIcon className="size-4" aria-hidden />
        </Button>
      </section>
      {hp.meetingEmbedCode.trim() && (
        <section aria-label="Book a meeting" className="site-container py-10 sm:py-14">
          <MeetingBookingCard embedCode={hp.meetingEmbedCode} />
        </section>
      )}
    </>
  )
}
