import sanitizeHtml from "sanitize-html"

export const DEFAULT_MEETING_EMBED = "https://calendly.com/mahintekx/30min"

/** Extract the widget URL; pasted scripts and event handlers never execute on our page. */
export function parseMeetingEmbed(code: string): { src: string; height: number } | null {
  const input = code.trim()
  if (!input || input.length > 20000) return null
  let source = input
  let height = 700
  if (input.startsWith("<")) {
    source = ""
    sanitizeHtml(input, {
      allowedTags: [],
      transformTags: {
        "*": (tagName, attributes) => {
          const candidate = tagName === "iframe" ? attributes.src : tagName === "div" ? attributes["data-url"] : undefined
          if (!source && candidate) {
            source = candidate
            const rawHeight = attributes.height || attributes.style?.match(/(?:^|;)\s*height\s*:\s*(\d+)px/i)?.[1]
            if (rawHeight && /^\d+$/.test(rawHeight)) height = Math.max(400, Math.min(1600, Number(rawHeight)))
          }
          return { tagName, attribs: {} }
        },
      },
    })
  }
  try {
    const url = new URL(source)
    if (url.protocol !== "https:" || url.username || url.password) return null
    if (url.hostname === "calendly.com" || url.hostname.endsWith(".calendly.com")) {
      url.searchParams.set("embed_type", "Inline")
    }
    return { src: url.toString(), height }
  } catch {
    return null
  }
}
