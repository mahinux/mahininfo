"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { saveClientLogoAction } from "@/app/dashboard/actions"
import type { ClientLogoRow } from "@/lib/portfolio/queries-admin"
import { FeaturedImageField } from "@/components/dashboard/featured-image-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Props = {
  initial?: ClientLogoRow | null
  cloudinaryCloudName: string
}

export function ClientLogoForm({ initial, cloudinaryCloudName }: Props) {
  const router = useRouter()
  const isEdit = Boolean(initial?.id)

  async function action(formData: FormData) {
    const result = await saveClientLogoAction(formData)
    if (result.error) {
      toast.error(result.error)
      return
    }
    toast.success(isEdit ? "Company updated" : "Company added")
    if (!isEdit && result.id) {
      router.push(`/dashboard/client-logos/${result.id}`)
      return
    }
    router.push("/dashboard/client-logos")
    router.refresh()
  }

  return (
    <form action={action} className="mx-auto max-w-2xl space-y-6">
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      {isEdit && initial ? (
        <FeaturedImageField
          target="client_logo"
          entityId={initial.id}
          initialPublicId={initial.logoPublicId ?? ""}
          cloudinaryCloudName={cloudinaryCloudName}
          formFieldName="logo_public_id"
        />
      ) : (
        <div className="space-y-2">
          <Label htmlFor="logo_public_id">Logo (optional)</Label>
          <Input
            id="logo_public_id"
            name="logo_public_id"
            placeholder="Paste Cloudinary public ID or URL after uploading elsewhere"
          />
          <p className="text-xs text-muted-foreground leading-relaxed">
            After you save, you can upload a file from this screen on the edit page.
          </p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="company_name">Company name</Label>
        <Input
          id="company_name"
          name="company_name"
          defaultValue={initial?.companyName}
          placeholder="Acme Inc."
          required
        />
        <p className="text-xs text-muted-foreground">Shown to screen readers and as link hint when a URL is set.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="website_url">Website (optional)</Label>
        <Input
          id="website_url"
          name="website_url"
          type="url"
          defaultValue={initial?.websiteUrl ?? ""}
          placeholder="https://example.com"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="sort_order">Sort order</Label>
        <Input
          id="sort_order"
          name="sort_order"
          type="number"
          defaultValue={initial?.sortOrder ?? 0}
        />
        <p className="text-xs text-muted-foreground">Lower numbers appear first in the strip.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit">{isEdit ? "Save company" : "Add company"}</Button>
        <Button type="button" variant="outline" nativeButton={false} render={<Link href="/dashboard/client-logos" />}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
