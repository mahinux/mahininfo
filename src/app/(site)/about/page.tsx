import type { Metadata } from "next"

import { AboutResumeView } from "@/components/blocks/about-resume"
import { getProjects, getResumeProfile, getSiteAndNav } from "@/lib/portfolio/queries"
import { stripHtmlToPlain } from "@/lib/html-utils"
import { pageMetadata } from "@/lib/page-metadata"

export async function generateMetadata(): Promise<Metadata> {
  const [{ site }, resume] = await Promise.all([getSiteAndNav(), getResumeProfile()])

  const description =
    stripHtmlToPlain(resume.aboutText || "").slice(0, 160) ||
    resume.headline ||
    `Resume and background — ${site.name}`
  return pageMetadata("/about", { title: "About", description, image: site.avatarPublicId })
}

export default async function AboutPage() {
  const [profile, projects, { site }] = await Promise.all([getResumeProfile(), getProjects(), getSiteAndNav()])
  const resume = { ...profile, displayName: profile.displayName.trim() || site.name, email: profile.email.trim() || site.email }
  return <AboutResumeView resume={resume} projects={projects} />
}
