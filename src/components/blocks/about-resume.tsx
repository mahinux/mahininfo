import Image from "next/image"
import Link from "next/link"
import {
  AwardIcon,
  BriefcaseIcon,
  GraduationCapIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { cloudinaryResumePhotoUrl } from "@/lib/cloudinary"
import type { ResumePublic } from "@/lib/portfolio/resume-types"
function aboutParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

export function AboutResumeView({ resume }: { resume: ResumePublic }) {
  const photoUrl = cloudinaryResumePhotoUrl(resume.resumePhotoPublicId || null, 560)
  const jobs = resume.jobExperience.filter((j) => j.company.trim() || j.title.trim())
  const edu = resume.education.filter((e) => e.institution.trim() || e.credential.trim())
  const certs = resume.certifications.filter((c) => c.name.trim())
  const skillBlocks = resume.skillSets.filter((s) => s.category.trim() || s.skills.length > 0)
  const social = resume.socialProfiles.filter((s) => s.label.trim() && s.url.trim())

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,280px)_1fr] lg:gap-14">
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm outline outline-[3px] outline-primary/70 outline-offset-[3px]">
            <div className="relative aspect-[4/5] w-full bg-muted">
              {photoUrl ? (
                <Image
                  src={photoUrl}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 280px"
                  priority
                />
              ) : (
                <div className="flex h-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
                  Add a resume photo from the dashboard
                </div>
              )}
            </div>
          </div>

          <Card className="border-border/80">
            <CardContent className="space-y-3 p-4 text-sm">
              <h2 className="font-heading text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Contact
              </h2>
              {resume.location.trim() ? (
                <p className="flex items-start gap-2 text-muted-foreground">
                  <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>{resume.location}</span>
                </p>
              ) : null}
              {resume.phone.trim() ? (
                <p className="flex items-start gap-2">
                  <PhoneIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <a href={`tel:${resume.phone.replace(/\s+/g, "")}`} className="text-primary underline-offset-4 hover:underline">
                    {resume.phone}
                  </a>
                </p>
              ) : null}
              {resume.email.trim() ? (
                <p className="flex items-start gap-2">
                  <MailIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <a href={`mailto:${resume.email}`} className="text-primary underline-offset-4 hover:underline">
                    {resume.email}
                  </a>
                </p>
              ) : null}
              {social.length > 0 ? (
                <ul className="space-y-1.5 pt-1">
                  {social.map((s) => (
                    <li key={`${s.label}-${s.url}`}>
                      <Link
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline-offset-4 hover:underline"
                      >
                        {s.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </CardContent>
          </Card>
        </aside>

        <div className="about-column min-w-0 space-y-12">
          <header>
            <p className="text-sm font-medium uppercase tracking-wider text-primary">Resume</p>
            <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight sm:text-5xl">{resume.displayName}</h1>
            {resume.headline.trim() ? (
              <p className="mt-3 text-lg text-muted-foreground leading-relaxed">{resume.headline}</p>
            ) : null}
          </header>

          {resume.aboutText.trim() ? (
            <section className="space-y-4">
              <h2 className="about-heading-accent font-heading text-xl font-semibold tracking-tight">
                About me
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                {aboutParagraphs(resume.aboutText).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>
          ) : null}

          {jobs.length > 0 ? (
            <section className="space-y-6">
              <h2 className="about-heading-accent flex items-center gap-2 font-heading text-xl font-semibold tracking-tight">
                <BriefcaseIcon className="size-6 text-primary" aria-hidden />
                Experience
              </h2>
              <div className="space-y-8">
                {jobs.map((job, i) => (
                  <div key={i} className="relative border-l-2 border-primary/25 pl-6">
                    <span className="absolute top-1.5 -left-[5px] size-2 rounded-full bg-primary" aria-hidden />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <p className="font-heading text-lg font-semibold">{job.title || "Role"}</p>
                        <p className="text-sm text-muted-foreground">
                          {job.company}
                          {job.location ? ` · ${job.location}` : ""}
                        </p>
                      </div>
                      <p className="text-sm tabular-nums text-muted-foreground">
                        {job.start}
                        {job.current ? " — Present" : job.end ? ` — ${job.end}` : ""}
                      </p>
                    </div>
                    {job.highlights.length > 0 ? (
                      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground leading-relaxed">
                        {job.highlights.map((h, j) => (
                          <li key={j}>{h}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {edu.length > 0 ? (
            <section className="space-y-6">
              <h2 className="about-heading-accent flex items-center gap-2 font-heading text-xl font-semibold tracking-tight">
                <GraduationCapIcon className="size-6 text-primary" aria-hidden />
                Education
              </h2>
              <ul className="space-y-6">
                {edu.map((e, i) => (
                  <li key={i} className="border-b border-border/60 pb-6 last:border-0 last:pb-0">
                    <p className="font-heading font-semibold">{e.institution}</p>
                    <p className="text-sm text-muted-foreground">{e.credential}</p>
                    {e.period ? <p className="mt-1 text-xs tabular-nums text-muted-foreground">{e.period}</p> : null}
                    {e.details.trim() ? <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{e.details}</p> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {certs.length > 0 ? (
            <section className="space-y-6">
              <h2 className="about-heading-accent flex items-center gap-2 font-heading text-xl font-semibold tracking-tight">
                <AwardIcon className="size-6 text-primary" aria-hidden />
                Certifications
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {certs.map((c, i) => (
                  <li key={i} className="rounded-xl border border-border/80 bg-muted/15 p-4">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-sm text-muted-foreground">{c.issuer}</p>
                    {c.date ? <p className="mt-1 text-xs text-muted-foreground">{c.date}</p> : null}
                    {c.url.trim() ? (
                      <Link href={c.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-primary underline-offset-4 hover:underline">
                        Verify / link
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {skillBlocks.length > 0 ? (
            <section className="space-y-6">
              <h2 className="about-heading-accent font-heading text-xl font-semibold tracking-tight">
                Skills
              </h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {skillBlocks.map((block, i) => (
                  <div key={i}>
                    {block.category.trim() ? (
                      <p className="mb-2 text-sm font-semibold text-foreground">{block.category}</p>
                    ) : null}
                    <div className="flex flex-wrap gap-2">
                      {block.skills.map((skill) => (
                        <Badge
                          key={skill}
                          variant="secondary"
                          className="border border-transparent font-normal transition-colors duration-200 hover:border-primary/50 hover:bg-[var(--accent-glow)]"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <Separator className="opacity-60" />
        </div>
      </div>
    </div>
  )
}
