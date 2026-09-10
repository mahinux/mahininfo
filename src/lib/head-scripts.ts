export type HeadScript =
  | { type: "src"; src: string; async: boolean; defer: boolean }
  | { type: "inline"; code: string }

const SCRIPT_TAG_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi

function parseAttrs(attrString: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  const attrRe = /([a-zA-Z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  let m: RegExpExecArray | null
  while ((m = attrRe.exec(attrString))) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? ""
  }
  return attrs
}

/** Extract <script> tags from a pasted tracking snippet (GA, GTM, ad pixels, …); everything else is ignored. */
export function parseHeadScripts(raw: string): HeadScript[] {
  const input = raw.trim()
  if (!input) return []
  const scripts: HeadScript[] = []
  SCRIPT_TAG_RE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = SCRIPT_TAG_RE.exec(input))) {
    const attrs = parseAttrs(match[1] || "")
    if (attrs.src) {
      try {
        const url = new URL(attrs.src)
        if (url.protocol !== "https:") continue
        scripts.push({ type: "src", src: url.toString(), async: "async" in attrs, defer: "defer" in attrs })
      } catch {
        continue
      }
    } else {
      const code = match[2].trim()
      if (code) scripts.push({ type: "inline", code })
    }
  }
  return scripts.slice(0, 10)
}
