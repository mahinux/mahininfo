import type { ResumePublic } from "@/lib/portfolio/resume-types"
import type { Project } from "@/lib/portfolio/types"
import { stripHtmlToPlain } from "@/lib/html-utils"

export type ResumeSection = {
  title: string
  entries: { title?: string; details?: string; paragraphs?: string[]; bullets?: string[]; url?: string }[]
}

export function resumeSections(resume: ResumePublic, projects: Project[]): ResumeSection[] {
  const sections: ResumeSection[] = [
    { title: "Professional Summary", entries: resume.aboutText.trim() ? [{ paragraphs: [stripHtmlToPlain(resume.aboutText)] }] : [] },
    { title: "Experience", entries: resume.jobExperience.filter((job) => job.company.trim() || job.title.trim()).map((job) => ({
      title: [job.title, job.company].filter(Boolean).join(" | "),
      details: [job.location, [job.start, job.current ? "Present" : job.end].filter(Boolean).join(" - ")].filter(Boolean).join(" | "),
      bullets: job.highlights.filter((text) => text.trim()),
    })) },
    { title: "Projects", entries: projects.map((project) => ({
      title: project.title,
      details: [project.year, project.tags.join(", ")].filter(Boolean).join(" | "),
      paragraphs: [stripHtmlToPlain(project.summary || project.summaryHtml)].filter(Boolean),
      url: `/projects/${project.slug}`,
    })) },
    { title: "Education", entries: resume.education.filter((entry) => entry.institution.trim() || entry.credential.trim()).map((entry) => ({
      title: entry.institution,
      details: [entry.credential, entry.period].filter(Boolean).join(" | "),
      paragraphs: [entry.details].filter(Boolean),
    })) },
    { title: "Skills", entries: resume.skillSets.filter((entry) => entry.skills.length > 0).map((entry) => ({
      title: entry.category,
      paragraphs: [entry.skills.join(", ")],
    })) },
    { title: "Certifications", entries: resume.certifications.filter((entry) => entry.name.trim()).map((entry) => ({
      title: entry.name,
      details: [entry.issuer, entry.date].filter(Boolean).join(" | "),
      url: /^https?:\/\//i.test(entry.url) ? entry.url : undefined,
    })) },
  ]
  return sections.filter((section) => section.entries.length > 0)
}

export function resumeText(resume: ResumePublic, projects: Project[], origin: string): string {
  const lines = [resume.displayName, resume.headline, [resume.email, resume.phone, resume.location].filter(Boolean).join(" | ")]
  for (const profile of resume.socialProfiles) {
    if (profile.label.trim() && profile.url.trim()) lines.push(`${profile.label}: ${profile.url}`)
  }
  for (const section of resumeSections(resume, projects)) {
    lines.push("", section.title.toUpperCase(), "")
    for (const entry of section.entries) {
      if (entry.title) lines.push(entry.title)
      if (entry.details) lines.push(entry.details)
      lines.push(...(entry.paragraphs ?? []), ...(entry.bullets ?? []).map((text) => `- ${text}`))
      if (entry.url) lines.push(new URL(entry.url, origin).href)
      lines.push("")
    }
  }
  return lines.join("\n") + "\n"
}
