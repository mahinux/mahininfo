import { DEFAULT_MEETING_EMBED, parseMeetingEmbed } from "@/lib/meeting-embed"
import { cn } from "@/lib/utils"

type CalendlyInlineEmbedProps = {
  className?: string
  embedCode?: string
}

export function CalendlyInlineEmbed({ className, embedCode = DEFAULT_MEETING_EMBED }: CalendlyInlineEmbedProps) {
  const embed = parseMeetingEmbed(embedCode)
  if (!embed) return null

  return (
    <iframe
      title="Book a meeting"
      src={embed.src}
      className={cn("mx-auto block w-full min-w-0 border-0 bg-transparent", className)}
      height={embed.height}
      loading="lazy"
      allow="camera; microphone; fullscreen; payment"
      referrerPolicy="strict-origin-when-cross-origin"
    />
  )
}
