const HEX_RE = /^#[0-9a-f]{6}$/i

/** Empty string means "use the site's default violet theme". */
export function sanitizeThemeColor(raw: unknown): string {
  const t = typeof raw === "string" ? raw.trim() : ""
  return HEX_RE.test(t) ? t.toLowerCase() : ""
}

/** Picks a readable near-white or near-black foreground for a given background hex (WCAG relative luminance). */
export function contrastingForeground(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const linear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const luminance = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
  return luminance > 0.42 ? "#141414" : "#fbfbfd"
}
