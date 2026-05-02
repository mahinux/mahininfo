"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"

import { uploadFeaturedImageAction } from "@/app/dashboard/actions"
import { cloudinaryFeaturedImageUrl, cloudinaryProfileImageUrl } from "@/lib/cloudinary"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type Props = {
  target: "project" | "blog" | "site_seo" | "client_logo" | "testimonial"
  /** Required when `target` is `site_seo` (which page’s OG image). */
  seoSlot?: "home" | "projects" | "blog" | "about"
  entityId?: string | null
  initialPublicId?: string
  /** From the server (reads CLOUDINARY_URL / NEXT_PUBLIC_*). Client bundles do not see CLOUDINARY_URL. */
  cloudinaryCloudName: string
  /** `name` on the Cloudinary public ID / URL input (default: featured image field). */
  formFieldName?: string
  /** Override default “Featured image” heading. */
  fieldLabel?: string
}

export function FeaturedImageField({
  target,
  seoSlot,
  entityId,
  initialPublicId = "",
  cloudinaryCloudName,
  formFieldName = "featured_image_public_id",
  fieldLabel,
}: Props) {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [fileInputKey, setFileInputKey] = useState(0)
  const [pending, setPending] = useState(false)
  const [publicId, setPublicId] = useState(initialPublicId)
  /** Until router.refresh picks up server props, keep Cloudinary’s URL so preview updates instantly. */
  const [justUploadedUrl, setJustUploadedUrl] = useState<string | null>(null)

  useEffect(() => {
    setPublicId(initialPublicId)
    setJustUploadedUrl(null)
  }, [initialPublicId])

  const derivedPreviewUrl =
    target === "testimonial"
      ? cloudinaryProfileImageUrl(publicId || null, 240, cloudinaryCloudName.trim() || undefined)
      : cloudinaryFeaturedImageUrl(publicId || null, "card", {
          cloudName: cloudinaryCloudName.trim() || undefined,
        })

  const previewUrl = justUploadedUrl ?? derivedPreviewUrl

  const folderHint =
    target === "site_seo"
      ? "portfolio/site-seo"
      : target === "client_logo"
        ? "portfolio/client-logos"
        : target === "testimonial"
          ? "portfolio/testimonials"
          : target === "blog"
            ? "portfolio/blog"
            : "portfolio/projects"

  const envKeyHint =
    target === "site_seo"
      ? "CLOUDINARY_SITE_SEO_FOLDER"
      : target === "client_logo"
        ? "CLOUDINARY_CLIENT_LOGOS_FOLDER"
        : target === "testimonial"
          ? "CLOUDINARY_TESTIMONIALS_FOLDER"
          : target === "blog"
            ? "CLOUDINARY_BLOG_FOLDER"
            : "CLOUDINARY_PROJECTS_FOLDER"

  const heading = fieldLabel ?? (target === "testimonial" ? "Author photo" : "Featured image")

  async function handleUpload() {
    if (!file || file.size === 0) {
      toast.error("Choose an image first.")
      return
    }

    const fd = new FormData()
    fd.append("file", file)
    fd.append("target", target)
    if (entityId) fd.append("entityId", entityId)
    if (target === "site_seo" && seoSlot) fd.append("seo_slot", seoSlot)

    setPending(true)
    try {
      const result = await uploadFeaturedImageAction(fd)
      if (result.error) {
        toast.error(result.error)
        return
      }
      if (result.secureUrl) {
        setPublicId(result.secureUrl)
        setJustUploadedUrl(null)
      } else if (result.publicId) {
        setPublicId(result.publicId)
      }
      toast.success(
        entityId || target === "site_seo" || target === "client_logo" || target === "testimonial"
          ? target === "testimonial"
            ? "Avatar saved."
            : "Featured image saved."
          : "Uploaded — save the form to attach it.",
      )
      setFile(null)
      setFileInputKey((k) => k + 1)
      if (
        entityId ||
        target === "site_seo" ||
        target === "client_logo" ||
        target === "testimonial"
      )
        router.refresh()
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="rounded-xl border border-border/80 bg-muted/25 p-4 space-y-4">
      <div>
        <Label className="text-base font-medium">{heading}</Label>
        <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
          Uploads go to Cloudinary folder{" "}
          <code className="rounded bg-muted px-1">{folderHint}</code> (override with{" "}
          <code className="rounded bg-muted px-1">{envKeyHint}</code>
          ). Paste either the public ID or a full{" "}
          <code className="rounded bg-muted px-1">res.cloudinary.com/…</code> URL — normalized on save. Preview
          uses your cloud name from the server environment.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          className={cn(
            "relative w-full max-w-md shrink-0 overflow-hidden rounded-lg border border-border bg-muted",
            target === "testimonial" ? "aspect-square max-w-[240px]" : "aspect-video",
          )}
        >
          {previewUrl ? (
            <Image
              key={previewUrl}
              src={previewUrl}
              alt="Featured preview"
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 448px"
            />
          ) : (
            <div className="flex h-full min-h-[120px] items-center justify-center px-4 text-center text-xs text-muted-foreground">
              {target === "testimonial" ? "No author photo" : "No featured image"}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="space-y-2">
            <Label htmlFor={`featured-file-${target}`} className="sr-only">
              Image file
            </Label>
            <Input
              id={`featured-file-${target}-${seoSlot ?? "default"}`}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={pending}
              key={fileInputKey}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="cursor-pointer text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary-foreground hover:file:bg-primary/90"
            />
          </div>
          <Button type="button" variant="secondary" disabled={pending} onClick={handleUpload}>
            {pending ? "Uploading…" : "Upload to Cloudinary"}
          </Button>

          <div className="space-y-2">
            <Label htmlFor={`featured-public-id-${target}`}>Cloudinary public ID</Label>
            <Input
              id={`featured-public-id-${target}-${seoSlot ?? "default"}`}
              name={formFieldName}
              value={publicId}
              onChange={(e) => {
                setPublicId(e.target.value)
                setJustUploadedUrl(null)
              }}
              placeholder={`${folderHint}/…`}
              autoComplete="off"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
