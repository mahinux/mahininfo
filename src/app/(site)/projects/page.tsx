import type { Metadata } from "next"

import { ProjectCard } from "@/components/blocks/project-card"
import { getProjects, getSiteAndNav } from "@/lib/portfolio/queries"
import { ogImagesFromPublicIds } from "@/lib/seo-metadata"

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteAndNav()
  const seo = site.pageSeo.projects
  const title = seo.metaTitle.trim() || `Projects — ${site.name}`
  const description =
    seo.metaDescription.trim() || site.homePage.projectsListing.description.slice(0, 320)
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

export default async function ProjectsPage() {
  const [{ site }, projects] = await Promise.all([getSiteAndNav(), getProjects()])
  const hero = site.homePage.projectsListing

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-2xl rounded-xl bg-gradient-to-b from-[var(--surface)] via-[var(--surface-raised)] to-[var(--surface)] p-6 ring-1 ring-[color:var(--border-subtle)] sm:p-8">
        <p className="text-sm font-medium uppercase tracking-wider text-primary">{hero.kicker}</p>
        <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight sm:text-5xl">{hero.title}</h1>
        <p className="mt-6 text-lg text-muted-foreground leading-relaxed">{hero.description}</p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {projects.map((project, i) => (
          <div
            key={project.slug}
            className="animate-fade-in-up opacity-0 [animation-fill-mode:both]"
            style={{ animationDelay: `${Math.min(i, 14) * 55}ms` }}
          >
            <ProjectCard project={project} returnTo="/projects" />
          </div>
        ))}
      </div>
    </div>
  )
}
