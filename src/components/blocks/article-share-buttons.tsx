"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { CopyIcon, Globe2Icon, Share2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"

type Props = {
  /** Absolute or path-only; path-only is expanded with `window.location.origin` on the client. */
  sharePath: string
  title: string
  description?: string
}

function buildAbsoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path
  if (typeof window === "undefined") return path
  const p = path.startsWith("/") ? path : `/${path}`
  return `${window.location.origin}${p}`
}

export function ArticleShareButtons({ sharePath, title, description }: Props) {
  const [url, setUrl] = useState(() =>
    sharePath.startsWith("http://") || sharePath.startsWith("https://") ? sharePath : "",
  )
  const [canNativeShare, setCanNativeShare] = useState(false)

  useEffect(() => {
    if (!url) setUrl(buildAbsoluteUrl(sharePath))
  }, [sharePath, url])

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function")
  }, [])

  const encoded = encodeURIComponent(url || "https://")
  const text = encodeURIComponent(title)

  async function copyLink() {
    const u = url || buildAbsoluteUrl(sharePath)
    try {
      await navigator.clipboard.writeText(u)
      toast.success("Link copied")
    } catch {
      toast.error("Could not copy link")
    }
  }

  async function nativeShare() {
    const u = url || buildAbsoluteUrl(sharePath)
    if (!navigator.share) {
      await copyLink()
      return
    }
    try {
      await navigator.share({
        title,
        text: description ?? title,
        url: u,
      })
    } catch (e) {
      if ((e as Error).name === "AbortError") return
      await copyLink()
    }
  }

  const shareLinks = [
    {
      label: "Share on X",
      href: `https://twitter.com/intent/tweet?url=${encoded}&text=${text}`,
    },
    {
      label: "Share on LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`,
    },
    {
      label: "Share on Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
    },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Share</span>
      {canNativeShare ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => void nativeShare()}
        >
          <Share2Icon className="size-3.5" aria-hidden />
          Share
        </Button>
      ) : null}
      <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => void copyLink()}>
        <CopyIcon className="size-3.5" aria-hidden />
        Copy link
      </Button>
      {shareLinks.map(({ label, href }) => (
        <Button
          key={label}
          variant="outline"
          size="sm"
          className="min-w-9 px-2 font-semibold"
          nativeButton={false}
          render={<a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} />}
        >
          {label.includes("X") ? (
            <span className="text-xs font-semibold" aria-hidden>
              X
            </span>
          ) : null}
          {label.includes("LinkedIn") ? (
            <span className="text-xs" aria-hidden>
              in
            </span>
          ) : null}
          {label.includes("Facebook") ? <Globe2Icon className="size-3.5 opacity-90" aria-hidden /> : null}
        </Button>
      ))}
    </div>
  )
}
