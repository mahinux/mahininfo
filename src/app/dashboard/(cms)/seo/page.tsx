import { SeoPagePicker } from "@/components/dashboard/seo-page-picker"
import { HeaderScriptsForm } from "@/components/dashboard/header-scripts-form"
import { SeoForm } from "@/components/dashboard/seo-form"
import { cloudinaryFeaturedImageUrl } from "@/lib/cloudinary"
import { fetchProjectRows, fetchBlogRows } from "@/lib/portfolio/queries-admin"
import { getSiteAndNav } from "@/lib/portfolio/queries"
import { readSeo, STATIC_SEO_PATHS } from "@/lib/seo-fields"
import { siteOrigin } from "@/lib/page-metadata"

const STATIC_PAGE_LABELS: Record<(typeof STATIC_SEO_PATHS)[number], string> = {
  "/": "Home",
  "/about": "About / Resume",
  "/projects": "Projects listing",
  "/blog": "Blog listing",
  "/contact": "Contact",
}

export default async function SeoPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [{ site }, projects, posts, params] = await Promise.all([getSiteAndNav(), fetchProjectRows(), fetchBlogRows(), searchParams])
  const siteImage = cloudinaryFeaturedImageUrl(site.avatarPublicId, "hero") ?? undefined
  const pages = [
    ...STATIC_SEO_PATHS.map((path) => ({
      path,
      label: STATIC_PAGE_LABELS[path],
      group: "Pages" as const,
      title: path === "/" ? site.name : STATIC_PAGE_LABELS[path],
      description: site.description,
      image: siteImage,
      editHref: undefined as string | undefined,
    })),
    ...projects.map((p) => ({
      path: `/projects/${p.slug}`,
      label: p.title,
      group: "Projects" as const,
      title: p.metaTitle || p.title,
      description: p.metaDescription || p.summary,
      image: cloudinaryFeaturedImageUrl(p.featuredImagePublicId, "hero") ?? siteImage,
      editHref: `/dashboard/projects/${p.id}`,
    })),
    ...posts.map((p) => ({
      path: `/blog/${p.slug}`,
      label: p.title,
      group: "Posts" as const,
      title: p.metaTitle || p.title,
      description: p.metaDescription || p.excerpt,
      image: cloudinaryFeaturedImageUrl(p.featuredImagePublicId, "hero") ?? siteImage,
      editHref: `/dashboard/blog/${p.id}`,
    })),
  ]
  const selected = pages.find((page) => page.path === params.page) || pages[0]
  const origin = siteOrigin()

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <div>
        <h1 className="text-2xl font-semibold">SEO</h1>
        <p className="mt-2 text-muted-foreground">Search metadata, social sharing, indexing, and tracking — all in one place.</p>
      </div>

      <section className="space-y-2 rounded-lg border p-4">
        <h2 className="text-lg font-semibold">Robots &amp; sitemap</h2>
        {!origin && <p className="text-sm">Set <code className="rounded bg-muted px-1">SITE_URL</code> to your production HTTPS domain to generate a working sitemap and canonical URLs.</p>}
        <p className="text-sm text-muted-foreground">
          <code className="rounded bg-muted px-1">/robots.txt</code> and{" "}
          <code className="rounded bg-muted px-1">/sitemap.xml</code> are generated automatically — no setup needed.
          The sitemap lists every page below except ones marked “noindex”, using each page’s canonical URL.
        </p>
        {origin && (
          <p className="text-sm">
            <a href="/robots.txt" target="_blank" rel="noreferrer" className="underline">View robots.txt</a>
            {" · "}
            <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="underline">View sitemap.xml</a>
          </p>
        )}
      </section>

      <section className="space-y-3 rounded-lg border p-4">
        <h2 className="text-lg font-semibold">Tracking &amp; header scripts</h2>
        <HeaderScriptsForm initial={site.homePage.headScripts} />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Pages</h2>
        <SeoPagePicker
          groups={["Pages", "Projects", "Posts"]}
          options={pages.map((p) => ({ path: p.path, label: p.label, group: p.group }))}
          selectedPath={selected.path}
        />
        <SeoForm
          key={selected.path}
          path={selected.path}
          initial={readSeo(site.homePage.seoPages[selected.path])}
          fallbackTitle={selected.title}
          fallbackDescription={selected.description}
          fallbackImage={selected.image}
          origin={origin}
          editHref={selected.editHref}
        />
      </section>
    </div>
  )
}
