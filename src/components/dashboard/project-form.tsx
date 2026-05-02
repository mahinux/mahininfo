"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { saveProjectAction } from "@/app/dashboard/actions"
import type { ProjectRow } from "@/lib/portfolio/queries-admin"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { FeaturedImageField } from "@/components/dashboard/featured-image-field"
import { RichTextEditor } from "@/components/dashboard/rich-text-editor"
import { escapeHtml } from "@/lib/html-utils"

type Props = {
  initial?: ProjectRow | null
  cloudinaryCloudName: string
}

export function ProjectForm({ initial, cloudinaryCloudName }: Props) {
  const router = useRouter()
  const isEdit = Boolean(initial?.id)
  const tagsStr = initial?.tags?.join(", ") ?? ""

  const initialSummaryHtml = initial?.summaryHtml?.trim()
    ? initial.summaryHtml
    : `<p>${escapeHtml(initial?.summary ?? "")}</p>`

  async function action(formData: FormData) {
    const result = await saveProjectAction(formData)
    if (result.error) {
      toast.error(result.error)
      return
    }
    toast.success(isEdit ? "Project updated" : "Project created")
    router.push("/dashboard/projects")
    router.refresh()
  }

  return (
    <form action={action} className="mx-auto max-w-2xl space-y-6">
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      <FeaturedImageField
        target="project"
        entityId={initial?.id}
        initialPublicId={initial?.featuredImagePublicId ?? ""}
        cloudinaryCloudName={cloudinaryCloudName}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            name="slug"
            defaultValue={initial?.slug}
            placeholder="my-project"
            required
          />
          <p className="text-xs text-muted-foreground">URL-safe; lowercase and hyphens.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="year">Year</Label>
          <Input id="year" name="year" defaultValue={initial?.year} placeholder="2026" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" defaultValue={initial?.title} required />
      </div>

      <div className="rounded-xl border border-border/80 bg-muted/15 p-4 space-y-4">
        <p className="text-sm font-medium">SEO (optional)</p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Overrides the browser tab title and search snippet. The featured image above is used for social
          previews when set.
        </p>
        <div className="space-y-2">
          <Label htmlFor="meta_title">Meta title</Label>
          <Input
            id="meta_title"
            name="meta_title"
            maxLength={200}
            defaultValue={initial?.metaTitle ?? ""}
            placeholder="Defaults to project title"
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
            placeholder="Defaults to a short excerpt from the summary"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Summary</Label>
        <RichTextEditor
          key={initial?.id ?? "new-project"}
          name="summary_html"
          initialHtml={initialSummaryHtml}
          placeholder="Describe the project — add formatting and inline images if you like."
          uploadKind="project"
          compact
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="tags">Tags</Label>
        <Input id="tags" name="tags" defaultValue={tagsStr} placeholder="Design, AI, React" />
        <p className="text-xs text-muted-foreground">Comma-separated.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="href">External link (optional)</Label>
          <Input id="href" name="href" defaultValue={initial?.href ?? ""} placeholder="https://…" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sort_order">Sort order</Label>
          <Input
            id="sort_order"
            name="sort_order"
            type="number"
            defaultValue={initial?.sort_order ?? 0}
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit">{isEdit ? "Save project" : "Create project"}</Button>
        <Button
          type="button"
          variant="outline"
          nativeButton={false}
          render={<Link href="/dashboard/projects" />}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
