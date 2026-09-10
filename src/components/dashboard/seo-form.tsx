"use client"

import { useState } from "react"
import { toast } from "sonner"
import { saveSeoAction } from "@/app/dashboard/seo-actions"
import { seoWords, type SeoFields } from "@/lib/seo-fields"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function SeoForm({ path, initial, fallbackTitle, fallbackDescription, fallbackImage, origin, editHref }: {
  path: string; initial: SeoFields; fallbackTitle: string; fallbackDescription: string; fallbackImage?: string; origin?: string; editHref?: string
}) {
  const [fields, setFields] = useState(initial)
  const [pending, setPending] = useState(false)
  const update = (key: keyof SeoFields, value: string | boolean) => setFields((old) => ({ ...old, [key]: value }))
  const title = fields.title || fallbackTitle
  const description = fields.description || fields.summary || fallbackDescription
  const canonical = fields.canonicalUrl || `${origin || "https://your-domain.com"}${fields.slug || path}`
  const hasImageOverride = /^https:\/\//.test(fields.ogImage)
  const previewImage = hasImageOverride ? fields.ogImage : fallbackImage
  async function save(form: FormData) {
    setPending(true)
    try {
      const result = await saveSeoAction(path, form)
      if (result.error) toast.error(result.error)
      else { toast.success("SEO settings saved"); setFields((old) => ({ ...old, updatedAt: new Date().toISOString() })) }
    } catch { toast.error("Could not save. Please try again.") } finally { setPending(false) }
  }
  return (
    <form action={save} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="space-y-2"><Label htmlFor="seo-title">SEO title</Label><Input id="seo-title" name="title" value={fields.title} onChange={(e) => update("title", e.target.value)} placeholder={fallbackTitle} /><p className={fields.title.length > 60 ? "text-sm text-amber-600" : "text-sm text-muted-foreground"}>{fields.title.length}/60 characters{fields.title.length > 60 ? " — may be truncated in search results" : ""}</p></div>
          <div className="space-y-2"><Label htmlFor="seo-description">SEO description</Label><Textarea id="seo-description" name="description" value={fields.description} onChange={(e) => update("description", e.target.value)} placeholder={fallbackDescription} /><p className={fields.description.length > 155 ? "text-sm text-amber-600" : "text-sm text-muted-foreground"}>{fields.description.length}/155 characters{fields.description.length > 155 ? " — may be truncated" : ""}</p></div>
          <div className="space-y-2"><Label htmlFor="seo-slug">Page path / slug</Label><Input id="seo-slug" name="slug" value={fields.slug || path} onChange={(e) => update("slug", e.target.value)} readOnly={!!editHref || path === "/projects" || path === "/blog"} />{editHref && <a href={editHref} className="text-sm underline">Edit the project/post slug in its content editor</a>}</div>
          <div className="space-y-2"><Label htmlFor="seo-canonical">Canonical URL override</Label><Input id="seo-canonical" name="canonicalUrl" type="url" value={fields.canonicalUrl} onChange={(e) => update("canonicalUrl", e.target.value)} placeholder="https://your-domain.com/page" /></div>
          <div className="space-y-2"><Label htmlFor="seo-summary">Plain-text summary (required)</Label><Textarea id="seo-summary" name="summary" required rows={5} value={fields.summary} onChange={(e) => update("summary", e.target.value)} placeholder="What is this page about, and why does it matter?" /><p className="text-sm text-muted-foreground">{seoWords(fields.summary)} words; aim for 40–60.</p></div>
          <label className="flex items-center gap-2"><input type="checkbox" name="noindex" checked={fields.noindex} onChange={(e) => update("noindex", e.target.checked)} /> Hide this page from search engines (noindex)</label>
          <div className="space-y-2"><Label htmlFor="seo-published">Published at (UTC)</Label><Input id="seo-published" type="datetime-local" name="publishedAt" value={fields.publishedAt.slice(0,16)} onChange={(e) => update("publishedAt", e.target.value)} /><p className="text-xs text-muted-foreground">Updated at: {fields.updatedAt || "Set automatically when you save"}</p></div>
        </div>
        <div className="space-y-4">
          <div className="space-y-2"><Label htmlFor="seo-image">OG image URL (optional override)</Label><Input id="seo-image" type="url" name="ogImage" value={fields.ogImage} onChange={(e) => update("ogImage", e.target.value)} placeholder="https://res.cloudinary.com/..." /></div>
          <div className="space-y-2"><Label htmlFor="seo-alt">OG image alt text</Label><Input id="seo-alt" name="ogImageAlt" required={!!fields.ogImage} value={fields.ogImageAlt} onChange={(e) => update("ogImageAlt", e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="seo-og-title">Social title</Label><Input id="seo-og-title" name="ogTitle" value={fields.ogTitle} onChange={(e) => update("ogTitle", e.target.value)} placeholder={title} /></div>
          <div className="space-y-2"><Label htmlFor="seo-og-description">Social description</Label><Textarea id="seo-og-description" name="ogDescription" value={fields.ogDescription} onChange={(e) => update("ogDescription", e.target.value)} placeholder={description} /></div>
          <div className="space-y-2"><Label htmlFor="seo-card">X / Twitter card type</Label><select id="seo-card" name="twitterCardType" value={fields.twitterCardType} onChange={(e) => update("twitterCardType", e.target.value)} className="w-full rounded-md border bg-background p-2"><option value="summary_large_image">Large image</option><option value="summary">Summary</option></select></div>
          <div className="space-y-2 rounded-lg border p-4"><h3 className="text-sm font-semibold">Google snippet preview</h3><p className="break-all text-xs">{canonical}</p><p className="text-xl text-blue-600">{title}</p><p className="text-sm">{description}</p></div>
          <div className="overflow-hidden rounded-lg border"><div className="aspect-[1200/630] bg-muted">{previewImage ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={previewImage} alt={fields.ogImageAlt || "Social preview"} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center p-4 text-sm text-muted-foreground">No image available — set an override above or add a featured image to this page.</div>}</div><div className="space-y-1 p-4"><h3 className="font-semibold">{fields.ogTitle || title}</h3><p className="text-sm">{fields.ogDescription || description}</p></div></div>
          <p className="text-xs text-muted-foreground">{previewImage ? (hasImageOverride ? "Using the OG image override above." : "Using this page’s own image (no override set).") : null} Previews are illustrative. Search engines and social platforms may choose different text.</p>
        </div>
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save SEO"}</Button>
    </form>
  )
}
