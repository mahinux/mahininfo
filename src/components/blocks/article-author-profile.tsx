import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cloudinaryProfileImageUrl, cloudinaryResumePhotoUrl } from "@/lib/cloudinary"
import { firstAboutSnippet } from "@/lib/html-utils"
import type { ResumePublic } from "@/lib/portfolio/resume-types"
import type { SitePublic } from "@/lib/portfolio/types"
import { ExternalLinkIcon, Link2Icon } from "lucide-react"

type Props = {
  site: SitePublic
  resume: ResumePublic
}

function SocialIcon({ kind }: { kind: "linkedin" | "github" | "twitter" | "other" }) {
  if (kind === "other") return <Link2Icon className="size-4 shrink-0 opacity-80" aria-hidden />
  return <ExternalLinkIcon className="size-4 shrink-0 opacity-80" aria-hidden />
}

function inferKind(href: string): "linkedin" | "github" | "twitter" | "other" {
  const u = href.toLowerCase()
  if (u.includes("linkedin.com")) return "linkedin"
  if (u.includes("github.com")) return "github"
  if (u.includes("twitter.com") || u.includes("x.com")) return "twitter"
  return "other"
}

function collectSocialLinks(resume: ResumePublic, site: SitePublic) {
  const seen = new Set<string>()
  const out: { href: string; label: string; kind: ReturnType<typeof inferKind> }[] = []
  const push = (href: string, label: string) => {
    const h = href.trim()
    if (!h || h === "#" || seen.has(h)) return
    seen.add(h)
    out.push({ href: h, label, kind: inferKind(h) })
  }
  for (const s of resume.socialProfiles) {
    if (s.url?.trim()) push(s.url, s.label || "Social")
  }
  push(site.links.linkedin, "LinkedIn")
  push(site.links.github, "GitHub")
  push(site.links.twitter, "X")
  return out
}

export function ArticleAuthorProfile({ site, resume }: Props) {
  const displayName = resume.displayName.trim() || site.name
  const role = resume.headline.trim() || site.tagline
  const about = firstAboutSnippet(resume.aboutText, 2, 260)
  const socials = collectSocialLinks(resume, site)

  /** Same headshot as the public About page (`resumePhotoPublicId`). */
  const photoUrl =
    cloudinaryResumePhotoUrl(resume.resumePhotoPublicId || null, 480) ??
    cloudinaryProfileImageUrl(site.avatarPublicId, 320)

  return (
    <div className="mt-12 rounded-2xl border border-border/80 bg-gradient-to-br from-muted/40 via-card to-muted/25 p-5 shadow-sm ring-1 ring-[color:var(--border-subtle)] sm:p-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <div className="relative mx-auto size-28 shrink-0 overflow-hidden rounded-2xl border border-border/70 bg-muted shadow-inner sm:mx-0 sm:size-32">
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt={displayName}
              width={256}
              height={256}
              className="size-full object-cover"
              sizes="128px"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
              Photo
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          <div>
            <p className="font-heading text-lg font-semibold tracking-tight sm:text-xl">{displayName}</p>
            {role ? <p className="mt-1 text-sm text-primary sm:text-base">{role}</p> : null}
          </div>

          {about ? (
            <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">{about}</p>
          ) : (
            <p className="text-sm text-muted-foreground">{site.description.slice(0, 200)}</p>
          )}

          {socials.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {socials.map((s) => (
                <Button
                  key={s.href}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  nativeButton={false}
                  render={<a href={s.href} target="_blank" rel="noopener noreferrer" />}
                >
                  <SocialIcon kind={s.kind} />
                  {s.label}
                </Button>
              ))}
            </div>
          ) : null}

          <Button nativeButton={false} render={<Link href="/about" />} className="mt-1 w-full sm:w-auto">
            About and full background
          </Button>
        </div>
      </div>
    </div>
  )
}
