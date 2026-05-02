import Image from "next/image"

import { RichHtmlContent } from "@/components/blocks/rich-html-content"
import { cloudinaryBodyImageUrl } from "@/lib/cloudinary"

const MARKDOWN_IMG = /^!\[([^\]]*)\]\(([^)]+)\)$/

function isCloudinaryHttps(s: string): boolean {
  return /^https:\/\/res\.cloudinary\.com\/.+/i.test(s.trim())
}

function BlogBodyBlock({ block }: { block: string }) {
  const trimmed = block.trim()
  if (!trimmed) return null

  if (isCloudinaryHttps(trimmed)) {
    return (
      <figure className="my-8 overflow-hidden rounded-xl border border-border/60 bg-muted">
        <div className="relative aspect-video w-full max-h-[min(70vh,520px)]">
          <Image
            src={trimmed}
            alt=""
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      </figure>
    )
  }

  const md = trimmed.match(MARKDOWN_IMG)
  if (md) {
    const alt = md[1].trim()
    const ref = md[2].trim()

    if (ref.startsWith("cloudinary:")) {
      const rawId = ref.slice("cloudinary:".length).trim()
      const url = cloudinaryBodyImageUrl(rawId)
      if (url) {
        return (
          <figure className="my-8 overflow-hidden rounded-xl border border-border/60 bg-muted">
            <div className="relative aspect-video w-full max-h-[min(70vh,520px)]">
              <Image
                src={url}
                alt={alt || "Article image"}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 768px"
              />
            </div>
            {alt ? (
              <figcaption className="border-t border-border/60 px-4 py-2 text-center text-sm text-muted-foreground">
                {alt}
              </figcaption>
            ) : null}
          </figure>
        )
      }
    }

    if (isCloudinaryHttps(ref)) {
      return (
        <figure className="my-8 overflow-hidden rounded-xl border border-border/60 bg-muted">
          <div className="relative aspect-video w-full max-h-[min(70vh,520px)]">
            <Image
              src={ref}
              alt={alt || ""}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </div>
          {alt ? (
            <figcaption className="border-t border-border/60 px-4 py-2 text-center text-sm text-muted-foreground">
              {alt}
            </figcaption>
          ) : null}
        </figure>
      )
    }
  }

  return <p className="whitespace-pre-wrap">{block}</p>
}

export function BlogBodyContent({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="prose-article space-y-6 text-base leading-relaxed">
      {paragraphs.map((block, i) => (
        <BlogBodyBlock key={i} block={block} />
      ))}
    </div>
  )
}

export function BlogArticleBody({
  bodyHtml,
  paragraphs,
}: {
  bodyHtml?: string
  paragraphs: string[]
}) {
  if (bodyHtml?.trim()) {
    return <RichHtmlContent html={bodyHtml} />
  }
  return <BlogBodyContent paragraphs={paragraphs} />
}
