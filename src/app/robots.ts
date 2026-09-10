import type { MetadataRoute } from "next"
import { siteOrigin } from "@/lib/page-metadata"

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin()
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/api"],
    },
    ...(origin ? { sitemap: `${origin}/sitemap.xml` } : {}),
  }
}
