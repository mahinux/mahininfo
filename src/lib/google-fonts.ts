/** Curated Google Font families (exact names for css2 API). Empty selection = theme default (Geist). */
export const SITE_GOOGLE_FONT_OPTIONS = [
  "Inter",
  "Roboto",
  "Open Sans",
  "Lato",
  "Montserrat",
  "Poppins",
  "Raleway",
  "Nunito",
  "Rubik",
  "Work Sans",
  "DM Sans",
  "IBM Plex Sans",
  "Source Sans 3",
  "Outfit",
  "Manrope",
  "Space Grotesk",
  "Sora",
  "Figtree",
  "Plus Jakarta Sans",
  "Lexend",
  "Merriweather",
  "Playfair Display",
  "Libre Baskerville",
] as const

const ALLOWED = new Set<string>(SITE_GOOGLE_FONT_OPTIONS)

export function sanitizeGoogleFontFamily(raw: unknown): string {
  const t = typeof raw === "string" ? raw.trim() : ""
  if (!t) return ""
  return ALLOWED.has(t) ? t : ""
}

export function googleFontsStylesheetHref(family: string): string | null {
  const safe = sanitizeGoogleFontFamily(family)
  if (!safe) return null
  const param = encodeURIComponent(safe).replace(/%20/g, "+")
  return `https://fonts.googleapis.com/css2?family=${param}:wght@400;500;600;700&display=swap`
}
