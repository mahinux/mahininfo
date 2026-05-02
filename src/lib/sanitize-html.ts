import sanitizeHtml from "sanitize-html"

/** Keep in sync with TipTap output + defensive allowlist (no jsdom — safe on Vercel serverless). */
const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "blockquote",
  "code",
  "pre",
  "hr",
  "figure",
  "figcaption",
  "div",
  "span",
] as const

export function sanitizeRichHtml(html: string): string {
  const trimmed = html.trim()
  if (!trimmed) return ""

  return sanitizeHtml(trimmed, {
    allowedTags: [...ALLOWED_TAGS],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "class", "width", "height"],
      "*": ["class", "width", "height"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: {
      img: ["http", "https"],
    },
    allowProtocolRelative: true,
  })
}
