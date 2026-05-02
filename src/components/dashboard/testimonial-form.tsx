"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { saveTestimonialAction } from "@/app/dashboard/actions"
import type { TestimonialRow } from "@/lib/portfolio/queries-admin"
import { Button } from "@/components/ui/button"
import { FeaturedImageField } from "@/components/dashboard/featured-image-field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Props = {
  initial?: TestimonialRow | null
  cloudinaryCloudName: string
}

export function TestimonialForm({ initial, cloudinaryCloudName }: Props) {
  const router = useRouter()
  const isEdit = Boolean(initial?.id)

  async function action(formData: FormData) {
    const result = await saveTestimonialAction(formData)
    if (result.error) {
      toast.error(result.error)
      return
    }
    toast.success(isEdit ? "Testimonial updated" : "Testimonial added")
    if (!isEdit && result.id) {
      router.push(`/dashboard/testimonials/${result.id}`)
      return
    }
    router.push("/dashboard/testimonials")
    router.refresh()
  }

  return (
    <form action={action} className="mx-auto max-w-2xl space-y-6">
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      <div className="space-y-2">
        <Label htmlFor="quote">Quote</Label>
        <Textarea
          id="quote"
          name="quote"
          rows={8}
          defaultValue={initial?.quote}
          placeholder="What they said about working with you…"
          required
          className="min-h-[180px]"
        />
        <p className="text-xs text-muted-foreground">
          Long quotes show a &ldquo;Read more&rdquo; on the site. Keep under ~12k characters.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="author_name">Author name</Label>
        <Input
          id="author_name"
          name="author_name"
          defaultValue={initial?.authorName}
          placeholder="Jane Doe"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="author_title">Role or company (optional)</Label>
        <Input
          id="author_title"
          name="author_title"
          defaultValue={initial?.authorTitle ?? ""}
          placeholder="VP Product · Acme"
        />
      </div>

      {isEdit && initial ? (
        <FeaturedImageField
          target="testimonial"
          entityId={initial.id}
          initialPublicId={initial.authorAvatarPublicId ?? ""}
          cloudinaryCloudName={cloudinaryCloudName}
          formFieldName="author_avatar_public_id"
        />
      ) : (
        <div className="space-y-2">
          <Label htmlFor="author_avatar_public_id">Author photo — Cloudinary public ID (optional)</Label>
          <Input
            id="author_avatar_public_id"
            name="author_avatar_public_id"
            defaultValue=""
            placeholder="portfolio/testimonials/your-photo-id"
            autoComplete="off"
          />
          <p className="text-xs text-muted-foreground">
            Paste a public ID or full <code className="rounded bg-muted px-1">res.cloudinary.com/…</code> URL. After
            you save, you can upload to Cloudinary from the edit screen.
          </p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="sort_order">Sort order</Label>
        <Input
          id="sort_order"
          name="sort_order"
          type="number"
          defaultValue={initial?.sortOrder ?? 0}
        />
        <p className="text-xs text-muted-foreground">Lower numbers appear first.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit">{isEdit ? "Save testimonial" : "Add testimonial"}</Button>
        <Button type="button" variant="outline" nativeButton={false} render={<Link href="/dashboard/testimonials" />}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
