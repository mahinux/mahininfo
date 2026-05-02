import type { ResumePublic } from "@/lib/portfolio/resume-types"

function escV3(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
}

function slugFileBase(name: string): string {
  const s = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  return s || "contact"
}

function structuredName(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ";;;;"
  if (parts.length === 1) return `${escV3(parts[0]!)};;;;`
  const given = parts[0]!
  const family = parts.slice(1).join(" ")
  return `${escV3(family)};${escV3(given)};;;`
}

export type BuildResumeVCardInput = {
  resume: ResumePublic
  /** Primary inbox shown on card (resume email, else site). */
  email: string
  siteOrigin?: string
  /** Extra mobile / WhatsApp line for the card file. */
  whatsappE164?: string
}

export function buildResumeVCard({ resume, email, siteOrigin, whatsappE164 }: BuildResumeVCardInput): {
  content: string
  fileName: string
} {
  const fn = resume.displayName.trim() || "Contact"
  const lines: string[] = ["BEGIN:VCARD", "VERSION:3.0", `FN:${escV3(fn)}`, `N:${structuredName(fn)}`]

  if (email.trim()) {
    lines.push(`EMAIL;TYPE=INTERNET:${escV3(email.trim())}`)
  }
  const phone = resume.phone.trim().replace(/\s+/g, " ")
  if (phone) {
    lines.push(`TEL;TYPE=CELL:${escV3(phone)}`)
  }
  if (whatsappE164?.trim()) {
    const w = whatsappE164.trim()
    const resumeNorm = resume.phone.replace(/\D/g, "")
    const waNorm = w.replace(/\D/g, "")
    if (!resumeNorm || resumeNorm !== waNorm) {
      lines.push(`TEL;TYPE=CELL:${escV3(w)}`)
    }
  }
  if (resume.location.trim()) {
    lines.push(`ADR;TYPE=HOME:;;${escV3(resume.location.trim())};;;;`)
  }
  if (siteOrigin?.trim()) {
    const base = siteOrigin.replace(/\/$/, "")
    lines.push(`URL:${escV3(`${base}/contact`)}`)
  }
  const noteParts: string[] = ["Reach out for collaborations or product work."]
  if (whatsappE164?.trim()) {
    noteParts.push(`WhatsApp: ${whatsappE164.trim()}`)
  }
  lines.push(`NOTE:${escV3(noteParts.join(" "))}`)
  lines.push("END:VCARD")

  return {
    content: `${lines.join("\r\n")}\r\n`,
    fileName: `${slugFileBase(fn)}.vcf`,
  }
}
