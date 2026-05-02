/** Escape minimal entities for building fallback HTML from plain text. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

/** Convert legacy paragraph array to simple HTML for the rich editor. */
export function paragraphsToFallbackHtml(paragraphs: string[]): string {
  if (!paragraphs.length) return ""
  return paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")
}

/** Strip tags for plain-text excerpt / DB summary column / validation. */
export function stripHtmlToPlain(html: string): string {
  return html
    .replace(/<\/p\s*>/gi, "\n\n")
    .replace(/<\/h[1-6]\s*>/gi, "\n\n")
    .replace(/<\/li\s*>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

/** First paragraph(s) of about text for short previews (e.g. author cards). */
export function firstAboutSnippet(aboutHtmlOrPlain: string, maxLines = 2, maxChars = 240): string {
  const plain = stripHtmlToPlain(aboutHtmlOrPlain).trim()
  if (!plain) return ""
  const parts = plain
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
  const joined = parts.slice(0, maxLines).join("\n\n")
  if (joined.length <= maxChars) return joined
  return `${joined.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`
}
