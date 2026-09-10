import type { Metadata } from "next"
import { headers } from "next/headers"

import { ContactPageView } from "@/components/blocks/contact-page-view"
import { CONTACT_WHATSAPP_E164 } from "@/lib/contact-constants"
import { stripHtmlToPlain } from "@/lib/html-utils"
import { getResumeProfile, getSiteAndNav } from "@/lib/portfolio/queries"
import { pageMetadata } from "@/lib/page-metadata"
import { buildResumeVCard } from "@/lib/vcard"

export async function generateMetadata(): Promise<Metadata> {
  const [{ site }, resume] = await Promise.all([getSiteAndNav(), getResumeProfile()])
  const displayName = resume.displayName.trim() || site.name
  const description =
    stripHtmlToPlain(resume.aboutText || "").slice(0, 160) ||
    resume.headline ||
    `Reach ${displayName} by email, social profiles, WhatsApp, or book a meeting.`
  return pageMetadata("/contact", {
    title: `Contact — ${displayName}`,
    description,
    image: site.avatarPublicId,
  })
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
      meetingEmbedCode={hp.meetingEmbedCode}
    />
  )
}
