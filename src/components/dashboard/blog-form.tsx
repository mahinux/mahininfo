"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { saveBlogPostAction } from "@/app/dashboard/actions"
import type { BlogPostRow } from "@/lib/portfolio/queries-admin"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { FeaturedImageField } from "@/components/dashboard/featured-image-field"
import { RichTextEditor } from "@/components/dashboard/rich-text-editor"
import { paragraphsToFallbackHtml } from "@/lib/html-utils"

type Props = {
  initial?: BlogPostRow | null
  cloudinaryCloudName: string
}

export function BlogForm({ initial, cloudinaryCloudName }: Props) {
  const router = useRouter()
  const isEdit = Boolean(initial?.id)
  const initialBodyHtml = initial?.bodyHtml?.trim()
    ? initial.bodyHtml
    : paragraphsToFallbackHtml(initial?.paragraphs ?? [])

  async function action(formData: FormData) {
    const result = await saveBlogPostAction(formData)
    if (result.error) {
      toast.error(result.error)
      return
    }
    toast.success(isEdit ? "Post updated" : "Post created")
    router.push("/dashboard/blog")
    router.refresh()
  }

  return (
    <form action={action} className="mx-auto max-w-2xl space-y-6">
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      <FeaturedImageField
        target="blog"
        entityId={initial?.id}
        initialPublicId={initial?.featuredImagePublicId ?? ""}
        cloudinaryCloudName={cloudinaryCloudName}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" defaultValue={initial?.slug} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="post_date">Date</Label>
          <Input id="post_date" name="post_date" type="date" defaultValue={initial?.date} required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" defaultValue={initial?.title} required />
      </div>

      <div className="rounded-xl border border-border/80 bg-muted/15 p-4 space-y-4">
        <p className="text-sm font-medium">SEO (optional)</p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Overrides the tab title and snippet. The featured image is used for Open Graph when set.
        </p>
        <div className="space-y-2">
          <Label htmlFor="meta_title">Meta title</Label>
          <Input
            id="meta_title"
            name="meta_title"
            maxLength={200}
            defaultValue={initial?.metaTitle ?? ""}
            placeholder="Defaults to post title"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="meta_description">Meta description</Label>
          <Textarea
            id="meta_description"
            name="meta_description"
            rows={3}
            maxLength={320}
            defaultValue={initial?.metaDescription ?? ""}
            placeholder="Defaults to excerpt"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="excerpt">Excerpt</Label>
        <Textarea id="excerpt" name="excerpt" rows={3} defaultValue={initial?.excerpt} required />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="reading_minutes">Reading minutes</Label>
          <Input
            id="reading_minutes"
            name="reading_minutes"
            type="number"
            min={1}
            defaultValue={initial?.readingMinutes ?? 5}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Body</Label>
        <RichTextEditor
          key={initial?.id ?? "new-blog"}
          name="body_html"
          initialHtml={initialBodyHtml}
          placeholder="Write your post… Use the toolbar for headings, lists, links, and images."
          uploadKind="blog"
        />
      </div>

      <div className="flex gap-3">
        <Button type="submit">{isEdit ? "Save post" : "Create post"}</Button>
        <Button type="button" variant="outline" nativeButton={false} render={<Link href="/dashboard/blog" />}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
