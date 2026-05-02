import Link from "next/link"
import { MailIcon, MapPinIcon, MessageCircleIcon, PhoneIcon } from "lucide-react"

import { CalendlyInlineEmbed } from "@/components/blocks/calendly-inline-embed"
import { SaveContactButton } from "@/components/blocks/save-contact-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CONTACT_WHATSAPP_E164, contactWhatsAppChatUrl } from "@/lib/contact-constants"
import type { ResumePublic } from "@/lib/portfolio/resume-types"

type Props = {
  resume: ResumePublic
  siteName: string
  displayEmail: string
  vcard: { content: string; fileName: string }
  calendlyTitle: string
  calendlyDescription: string
}

export function ContactPageView({
  resume,
  siteName,
  displayEmail,
  vcard,
  calendlyTitle,
  calendlyDescription,
}: Props) {
  const social = resume.socialProfiles.filter((s) => s.label.trim() && s.url.trim())
  const waUrl = contactWhatsAppChatUrl()

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-wider text-primary">Contact</p>
        <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight sm:text-5xl">Get in touch</h1>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          Same details as on the about page—book a call, save my card, or message on WhatsApp for quick questions.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
        <Card className="border-border/80">
          <CardContent className="space-y-4 p-6 sm:p-8">
            <h2 className="font-heading text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Contact
            </h2>
            <p className="font-heading text-xl font-semibold tracking-tight">{resume.displayName}</p>
            {resume.headline.trim() ? (
              <p className="text-sm text-muted-foreground leading-relaxed">{resume.headline}</p>
            ) : null}
            <div className="space-y-3 border-t border-border/60 pt-4 text-sm">
              {resume.location.trim() ? (
                <p className="flex items-start gap-2 text-muted-foreground">
                  <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>{resume.location}</span>
                </p>
              ) : null}
              {resume.phone.trim() ? (
                <p className="flex items-start gap-2">
                  <PhoneIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <a
                    href={`tel:${resume.phone.replace(/\s+/g, "")}`}
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    {resume.phone}
                  </a>
                </p>
              ) : null}
              {displayEmail.trim() ? (
                <p className="flex items-start gap-2">
                  <MailIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <a href={`mailto:${displayEmail}`} className="text-primary underline-offset-4 hover:underline">
                    {displayEmail}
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
            </div>
            <div className="flex flex-wrap gap-3 border-t border-border/60 pt-6">
              <SaveContactButton fileName={vcard.fileName} vcard={vcard.content} />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="border-emerald-600/25 bg-emerald-500/[0.06] dark:border-emerald-500/30 dark:bg-emerald-500/[0.08]">
            <CardContent className="space-y-4 p-6 sm:p-8">
              <Badge variant="secondary" className="border-emerald-600/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100">
                WhatsApp
              </Badge>
              <h2 className="font-heading text-lg font-semibold tracking-tight">Prefer a direct message?</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                For short questions or quick coordination, message me on WhatsApp at{" "}
                <span className="font-medium text-foreground">{CONTACT_WHATSAPP_E164}</span>.
              </p>
              <Button
                size="lg"
                className="w-full gap-2 bg-[#25D366] text-white hover:bg-[#20BD5A] sm:w-auto dark:bg-[#25D366] dark:hover:bg-[#20BD5A]"
                nativeButton={false}
                render={<Link href={waUrl} target="_blank" rel="noopener noreferrer" />}
              >
                <MessageCircleIcon className="size-5" aria-hidden />
                Message on WhatsApp
              </Button>
            </CardContent>
          </Card>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Business inquiries for {siteName} can also use email or the calendar below.
          </p>
        </div>
      </div>

      <section className="mt-16 min-w-0 sm:mt-20">
        <div className="min-w-0 rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-violet-500/5 p-4 ring-1 ring-[color:var(--border-subtle)] sm:p-8 lg:p-10">
          <h2 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">{calendlyTitle}</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">{calendlyDescription}</p>
          <CalendlyInlineEmbed />
        </div>
      </section>
    </div>
  )
}
