import Link from "next/link"
import { ResumeDownload } from "@/components/blocks/resume-download"
import { resumeSections } from "@/lib/portfolio/resume-document"
import type { ResumePublic } from "@/lib/portfolio/resume-types"
import type { Project } from "@/lib/portfolio/types"

export function AboutResumeView({ resume, projects }: { resume: ResumePublic; projects: Project[] }) {
  const sections = resumeSections(resume, projects)
  return (
    <div className="site-container resume-page py-14 sm:py-20">
      <ResumeDownload />
      <article className="resume-document mt-8 space-y-8 break-words text-base leading-relaxed">
        <header className="space-y-3 border-b border-border pb-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{resume.displayName}</h1>
          {resume.headline && <p className="text-lg">{resume.headline}</p>}
          <div className="space-y-1 text-sm">
            {resume.email && <p><a href={`mailto:${resume.email}`} className="underline underline-offset-4">{resume.email}</a></p>}
            {resume.phone && <p><a href={`tel:${resume.phone.replace(/\s+/g, "")}`}>{resume.phone}</a></p>}
            {resume.location && <p>{resume.location}</p>}
            {resume.socialProfiles.filter((link) => link.label.trim() && link.url.trim()).map((link) => (
              <p key={`${link.label}-${link.url}`}>{link.label}: <a href={link.url} className="underline underline-offset-4">{link.url}</a></p>
            ))}
          </div>
        </header>
        {sections.map((section) => (
          <section key={section.title} className="resume-section space-y-4">
            <h2 className="border-b border-border pb-2 text-lg font-bold uppercase tracking-wide">{section.title}</h2>
            {section.entries.map((entry, index) => (
              <div key={index} className="resume-entry space-y-2">
                {entry.title && <h3 className="font-semibold">{entry.title}</h3>}
                {entry.details && <p className="text-sm">{entry.details}</p>}
                {entry.paragraphs?.map((text, index) => <p key={index} className="whitespace-pre-line">{text}</p>)}
                {!!entry.bullets?.length && <ul className="list-disc space-y-1 pl-5">{entry.bullets.map((text, index) => <li key={index}>{text}</li>)}</ul>}
                {entry.url && <Link href={entry.url} className="inline-block text-sm underline underline-offset-4">{section.title === "Projects" ? "View project" : entry.url}</Link>}
              </div>
            ))}
          </section>
        ))}
      </article>
    </div>
  )
}
