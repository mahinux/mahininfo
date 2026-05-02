import type { Metadata } from "next"
import { headers } from "next/headers"

import { ContactPageView } from "@/components/blocks/contact-page-view"
import { CONTACT_WHATSAPP_E164 } from "@/lib/contact-constants"
import { stripHtmlToPlain } from "@/lib/html-utils"
import { getResumeProfile, getSiteAndNav } from "@/lib/portfolio/queries"
import { ogImagesFromPublicIds } from "@/lib/seo-metadata"
import { buildResumeVCard } from "@/lib/vcard"

export async function generateMetadata(): Promise<Metadata> {
  const [{ site }, resume] = await Promise.all([getSiteAndNav(), getResumeProfile()])
  const seo = site.pageSeo.about
  const displayName = resume.displayName.trim() || site.name
  const fallbackDesc =
    stripHtmlToPlain(resume.aboutText || "").slice(0, 160) ||
    resume.headline ||
    `Contact, social links, and booking — ${site.name}`
  const title = `Contact — ${displayName}`
  const description =
    seo.metaDescription.trim() ||
    `Reach ${displayName} by email, social profiles, WhatsApp, or book a meeting.`
  const og = ogImagesFromPublicIds(seo.ogImagePublicId, site.avatarPublicId)
  const ogTitle = `${displayName} — Contact`
  return {
    title,
    description: description.length > 320 ? `${description.slice(0, 317)}…` : description,
    openGraph: {
      title: ogTitle,
      description: fallbackDesc,
      ...(og ? { images: og } : {}),
    },
  }
}

export default async function ContactPage() {
  const [{ site }, resume] = await Promise.all([getSiteAndNav(), getResumeProfile()])
  const hdrs = await headers()
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host") ?? ""
  const proto = hdrs.get("x-forwarded-proto") ?? "https"
  const siteOrigin = host ? `${proto}://${host}` : undefined
  const displayEmail = resume.email.trim() || site.email.trim()
  const hp = site.homePage
  const vcard = buildResumeVCard({
    resume,
    email: displayEmail,
    siteOrigin,
    whatsappE164: CONTACT_WHATSAPP_E164,
  })

  return (
    <ContactPageView
      resume={resume}
      siteName={site.name}
      displayEmail={displayEmail}
      vcard={vcard}
      calendlyTitle={hp.calendlyTitle}
      calendlyDescription={hp.calendlyDescription}
    />
  )
}
