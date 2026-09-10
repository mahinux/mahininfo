"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { clearFaviconAction, uploadFaviconAction } from "@/app/dashboard/actions"
import { cloudinaryFaviconUrl } from "@/lib/cloudinary"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Props = {
  currentPublicId: string
}

export function FaviconUpload({ currentPublicId }: Props) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [clearing, setClearing] = useState(false)

  const previewUrl = cloudinaryFaviconUrl(currentPublicId || null, 64)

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
      const result = await uploadFaviconAction(fd)
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success("Favicon uploaded — may take a moment to update in browser tabs.")
      form.reset()
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  async function onClear() {
    setClearing(true)
    try {
      const result = await clearFaviconAction()
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success("Favicon removed — back to the default.")
      router.refresh()
    } finally {
      setClearing(false)
    }
  }

  return (
    <div className="rounded-xl border border-border/80 bg-muted/25 p-4">
      <Label className="text-base font-medium">Favicon</Label>
      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
        Shown as the browser tab icon. A square image works best (it&apos;s cropped to a square automatically).
        Uploads use folder <code className="rounded bg-muted px-1">portfolio/site-favicon</code> unless{" "}
        <code className="rounded bg-muted px-1">CLOUDINARY_SITE_FAVICON_FOLDER</code> is set.
      </p>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-background">
          {previewUrl ? (
            <Image key={previewUrl} src={previewUrl} alt="Current favicon" width={44} height={44} className="size-full object-cover" />
          ) : (
            <span className="text-[10px] text-muted-foreground">Default</span>
          )}
        </div>

        <form onSubmit={onSubmit} className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="favicon-file" className="sr-only">
              Favicon file
            </Label>
            <Input
              id="favicon-file"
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
