/** Allowlisted in-app paths for contextual “back” links (no open redirects). */
const ALLOWED_RETURN_TO = new Set(["/", "/projects", "/blog", "/about"])

function firstParam(v: string | string[] | undefined): string | undefined {
  if (v === undefined) return undefined
  return Array.isArray(v) ? v[0] : v
}

/**
 * Validates `returnTo` query (single path). Falls back to section default when missing/invalid.
 */
export function normalizeReturnTo(
  raw: string | string[] | undefined,
  fallback: "/projects" | "/blog",
): string {
  const v = firstParam(raw)?.trim()
  if (!v) return fallback
  try {
    const decoded = decodeURIComponent(v)
    if (ALLOWED_RETURN_TO.has(decoded)) return decoded
  } catch {
    // ignore malformed encoding
  }
  return fallback
}

export function returnToLabel(path: string): string {
  switch (path) {
    case "/":
      return "Home"
    case "/projects":
      return "Projects"
    case "/blog":
      return "Blog"
    case "/about":
      return "About"
    default:
      return "Back"
  }
}
