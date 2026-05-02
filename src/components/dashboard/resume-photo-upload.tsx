"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { clearResumePhotoAction, uploadResumePhotoAction } from "@/app/dashboard/actions"
import { cloudinaryResumePhotoUrl } from "@/lib/cloudinary"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Props = {
  currentPublicId: string
}

export function ResumePhotoUpload({ currentPublicId }: Props) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [clearing, setClearing] = useState(false)

  const previewUrl = cloudinaryResumePhotoUrl(currentPublicId || null, 320)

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
      const result = await uploadResumePhotoAction(fd)
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success("Resume photo uploaded.")
      form.reset()
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  async function onClear() {
    setClearing(true)
    try {
      const result = await clearResumePhotoAction()
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success("Photo removed.")
      router.refresh()
    } finally {
      setClearing(false)
    }
  }

  return (
    <div className="rounded-xl border border-border/80 bg-muted/25 p-4">
      <Label className="text-base font-medium">Resume / profile photo</Label>
      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
        Shown on your public About page (headshot or resume preview image). Uses Cloudinary folder{" "}
        <code className="rounded bg-muted px-1">portfolio/resume</code> unless{" "}
        <code className="rounded bg-muted px-1">CLOUDINARY_RESUME_PHOTO_FOLDER</code> is set.
      </p>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative aspect-[4/5] w-full max-w-[160px] shrink-0 overflow-hidden rounded-xl border border-border bg-muted shadow-inner">
          {previewUrl ? (
            <Image
              key={previewUrl}
              src={previewUrl}
              alt="Resume photo preview"
              fill
              className="object-cover"
              sizes="160px"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-2 text-center text-xs text-muted-foreground">
              No photo
            </div>
          )}
        </div>

        <form onSubmit={onSubmit} className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="resume-photo-file" className="sr-only">
              Image file
            </Label>
            <Input
              id="resume-photo-file"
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
