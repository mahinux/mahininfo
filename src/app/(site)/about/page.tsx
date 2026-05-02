import type { Metadata } from "next"

import { AboutResumeView } from "@/components/blocks/about-resume"
import { getResumeProfile, getSiteAndNav } from "@/lib/portfolio/queries"
import { stripHtmlToPlain } from "@/lib/html-utils"
import { ogImagesFromPublicIds } from "@/lib/seo-metadata"

export async function generateMetadata(): Promise<Metadata> {
  const [{ site }, resume] = await Promise.all([getSiteAndNav(), getResumeProfile()])
  const seo = site.pageSeo.about
  const displayName = resume.displayName.trim() || site.name
  const fallbackDesc =
    stripHtmlToPlain(resume.aboutText || "").slice(0, 160) ||
    resume.headline ||
    `Resume and background — ${site.name}`
  const title = seo.metaTitle.trim() || "About"
  const description = seo.metaDescription.trim() || fallbackDesc
  const og = ogImagesFromPublicIds(seo.ogImagePublicId, site.avatarPublicId)
  const ogTitle = seo.metaTitle.trim() ? title : `${displayName} — About`
  return {
    title,
    description,
    openGraph: {
      title: ogTitle,
      description,
      ...(og ? { images: og } : {}),
    },
  }
}

export default async function AboutPage() {
  const resume = await getResumeProfile()
  return <AboutResumeView resume={resume} />
}
