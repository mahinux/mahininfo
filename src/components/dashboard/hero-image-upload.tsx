"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { uploadHeroImageAction } from "@/app/dashboard/actions"
import { cloudinaryProfileImageUrl } from "@/lib/cloudinary"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Props = {
  currentPublicId: string
}

export function HeroImageUpload({ currentPublicId }: Props) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  const previewUrl = cloudinaryProfileImageUrl(currentPublicId || null, 192)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const file = fd.get("file")
    if (!file || !(file instanceof File) || file.size === 0) {
      toast.error("Choose an image first.")
      return
    }

    setPending(true)
    try {
      const result = await uploadHeroImageAction(fd)
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success("Uploaded to Cloudinary and set as hero portrait.")
      form.reset()
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="rounded-xl border border-border/80 bg-muted/25 p-4">
      <Label className="text-base font-medium">Upload hero portrait</Label>
      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
        Images go to folder{" "}
        <code className="rounded bg-muted px-1">portfolio</code> by default. Server needs{" "}
        <code className="rounded bg-muted px-1">CLOUDINARY_API_KEY</code> +{" "}
        <code className="rounded bg-muted px-1">CLOUDINARY_API_SECRET</code> (and cloud name), or a single{" "}
        <code className="rounded bg-muted px-1">CLOUDINARY_URL</code> from the Cloudinary dashboard — all in{" "}
        <code className="rounded bg-muted px-1">.env.local</code>. Restart{" "}
        <code className="rounded bg-muted px-1">npm run dev</code> after editing.
      </p>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative size-28 shrink-0 overflow-hidden rounded-full border-2 border-border bg-muted shadow-inner">
          {previewUrl ? (
            <Image
              key={previewUrl}
              src={previewUrl}
              alt="Current hero portrait"
              fill
              className="object-cover"
              sizes="112px"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              No photo
            </div>
          )}
        </div>

        <form onSubmit={onSubmit} className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="hero-file" className="sr-only">
              Image file
            </Label>
            <Input
              id="hero-file"
              name="file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={pending}
              className="cursor-pointer text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary-foreground hover:file:bg-primary/90"
            />
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? "Uploading…" : "Upload"}
          </Button>
        </form>
      </div>
    </div>
  )
}
