import type { NavItem } from "@/lib/portfolio/types"

/** Small monochrome marks for the header's supported social platforms. */
export function SocialIcon({ name }: { name: NonNullable<NavItem["icon"]> }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true">
      {name === "linkedin" && <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 10v7m0-10v.01M11 17v-7m0 3a3 3 0 0 1 6 0v4" /></>}
      {name === "dribbble" && <><circle cx="12" cy="12" r="9" /><path d="M7 4c5 6 8 12 9 16M3 10c7 1 12-1 16-5M5 18c3-6 9-8 16-6" /></>}
      {name === "github" && <><path d="M9 22v-4c-4 1-4-2-6-2m12 6v-4a3.5 3.5 0 0 0-1-3c3-.4 6-1.5 6-6a5 5 0 0 0-1.5-3.5c.2-1 .2-2.2-.5-3.5-2 0-3.5 1.5-3.5 1.5a13 13 0 0 0-5 0S8 2 6 2c-.7 1.3-.7 2.5-.5 3.5A5 5 0 0 0 4 9c0 4.5 3 5.6 6 6a3.5 3.5 0 0 0-1 3" /></>}
      {name === "twitter" && <><path d="m4 3 12 18h4L8 3H4ZM20 3l-7 8M4 21l7-8" /></>}
      {name === "instagram" && <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>}
      {name === "website" && <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></>}
    </svg>
  )
}
