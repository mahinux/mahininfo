import DOMPurify from "isomorphic-dompurify"

/** Keep in sync with TipTap output + defensive allowlist. */
export function sanitizeRichHtml(html: string): string {
  const trimmed = html.trim()
  if (!trimmed) return ""
  return DOMPurify.sanitize(trimmed, {
    ALLOWED_TAGS: [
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
    ],
    ALLOWED_ATTR: ["href", "target", "rel", "src", "alt", "class", "width", "height"],
    ALLOW_DATA_ATTR: false,
  })
}
