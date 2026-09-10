import type { Metadata } from "next"

import { ProjectCard } from "@/components/blocks/project-card"
import { ProjectsPagination } from "@/components/blocks/projects-pagination"
import { getProjects, getSiteAndNav } from "@/lib/portfolio/queries"
import { sliceProjectsListingPage } from "@/lib/projects-listing"
import { pageMetadata } from "@/lib/page-metadata"

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteAndNav()
  const title = `Projects — ${site.name}`
  const description = site.homePage.projectsListing.description.slice(0, 320)
  return pageMetadata("/projects", { title, description, image: site.avatarPublicId })
}

type Props = {
  searchParams: Promise<{ page?: string | string[] }>
}

export default async function ProjectsPage({ searchParams }: Props) {
  const [{ site }, allProjects, sp] = await Promise.all([getSiteAndNav(), getProjects(), searchParams])
  const hero = site.homePage.projectsListing
  const { projects, page, totalPages, total } = sliceProjectsListingPage(allProjects, sp.page)

  return (
    <div className="site-container py-14 sm:py-20">
      <div className="space-y-3">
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
            <ProjectCard project={project} returnTo="/projects" titleOnly showTags />
          </div>
        ))}
      </div>

      <ProjectsPagination page={page} totalPages={totalPages} total={total} />
    </div>
  )
}
