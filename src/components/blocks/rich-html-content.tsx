import { sanitizeRichHtml } from "@/lib/sanitize-html"

type Props = {
  html: string
  className?: string
}

/** Server-safe HTML from CMS (TipTap). */
export function RichHtmlContent({ html, className }: Props) {
  const safe = sanitizeRichHtml(html)
  if (!safe) return null

  return (
    <div
      className={
        className ??
        "rich-html prose-article max-w-none text-base leading-relaxed [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-primary/30 [&_blockquote]:pl-4 [&_blockquote]:italic [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-sm [&_figcaption]:mt-2 [&_figcaption]:text-center [&_figcaption]:text-sm [&_figcaption]:text-muted-foreground [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:font-heading [&_h3]:text-xl [&_h3]:font-semibold [&_hr]:my-8 [&_img]:mx-auto [&_img]:my-6 [&_img]:block [&_img]:max-h-[560px] [&_img]:max-w-full [&_img]:rounded-lg [&_img]:border [&_img]:border-border/60 [&_li]:my-1 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:bg-muted [&_pre]:p-4 [&_pre]:text-sm [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6"
      }
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  )
}
