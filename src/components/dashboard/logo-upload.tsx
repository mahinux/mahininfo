"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { clearSiteLogoAction, uploadSiteLogoAction } from "@/app/dashboard/actions"
import { cloudinaryLogoUrl } from "@/lib/cloudinary"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Props = {
  currentPublicId: string
}

export function LogoUpload({ currentPublicId }: Props) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [clearing, setClearing] = useState(false)

  const previewUrl = cloudinaryLogoUrl(currentPublicId || null, 36)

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
      const result = await uploadSiteLogoAction(fd)
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success("Logo uploaded — header will show this image instead of your name.")
      form.reset()
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  async function onClear() {
    setClearing(true)
    try {
      const result = await clearSiteLogoAction()
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success("Logo removed.")
      router.refresh()
    } finally {
      setClearing(false)
    }
  }

  return (
    <div className="rounded-xl border border-border/80 bg-muted/25 p-4">
      <Label className="text-base font-medium">Header logo</Label>
      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
        When set, the header shows this image instead of the monogram and site name. PNG or SVG-style
        marks work best; wide logos scale to a fixed height. Uploads use folder{" "}
        <code className="rounded bg-muted px-1">portfolio/site-logo</code> unless{" "}
        <code className="rounded bg-muted px-1">CLOUDINARY_SITE_LOGO_FOLDER</code> is set.
      </p>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex h-11 min-w-[7rem] max-w-[200px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-background px-3 py-1">
          {previewUrl ? (
            <Image
              key={previewUrl}
              src={previewUrl}
              alt="Current logo"
              width={180}
              height={44}
              className="h-9 w-auto max-w-full object-contain object-left"
            />
          ) : (
            <span className="text-xs text-muted-foreground">No logo</span>
          )}
        </div>

        <form onSubmit={onSubmit} className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="logo-file" className="sr-only">
              Logo file
            </Label>
            <Input
              id="logo-file"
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
          {currentPublicId ? (
            <Button type="button" variant="outline" disabled={clearing} onClick={onClear}>
              {clearing ? "Removing…" : "Remove"}
            </Button>
          ) : null}
        </form>
      </div>
    </div>
  )
}
