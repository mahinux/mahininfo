import type { Project } from "@/lib/portfolio/types"

export const PROJECTS_PER_PAGE = 6

export function projectsListingHref(page: number): string {
  return page > 1 ? `/projects?page=${page}` : "/projects"
}

export type ProjectsListingSlice = {
  projects: Project[]
  page: number
  totalPages: number
  total: number
}

export function sliceProjectsListingPage(
  all: Project[],
  rawPage: string | string[] | undefined,
  perPage = PROJECTS_PER_PAGE,
): ProjectsListingSlice {
  const parsed = Number.parseInt(Array.isArray(rawPage) ? (rawPage[0] ?? "1") : (rawPage ?? "1"), 10)
  const page = Number.isFinite(parsed) && parsed >= 1 ? parsed : 1
  const total = all.length
  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * perPage
  const projects = all.slice(start, start + perPage)
  return { projects, page: safePage, totalPages, total }
}
