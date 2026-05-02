import type { ReactNode } from "react"
import { unstable_noStore as noStore } from "next/cache"

export default async function BlogLayout({ children }: { children: ReactNode }) {
  noStore()
  return children
}
