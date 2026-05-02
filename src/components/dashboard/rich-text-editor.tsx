"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import Image from "@tiptap/extension-image"
import Link from "@tiptap/extension-link"
import Placeholder from "@tiptap/extension-placeholder"
import TextAlign from "@tiptap/extension-text-align"
import Underline from "@tiptap/extension-underline"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  Heading2Icon,
  Heading3Icon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  QuoteIcon,
  Redo2Icon,
  StrikethroughIcon,
  UnderlineIcon,
  Undo2Icon,
} from "lucide-react"
import { toast } from "sonner"

import { uploadEditorImageAction } from "@/app/dashboard/actions"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Props = {
  name: string
  initialHtml: string
  placeholder?: string
  /** Passed to Cloudinary folder (`portfolio/editor/blog` or `portfolio/editor/projects`). */
  uploadKind: "blog" | "project"
  className?: string
  /** Shorter editor area (e.g. project summary). */
  compact?: boolean
}

function ToolbarBtn({
  active,
  disabled,
  onClick,
  title,
  children,
}: {
  active?: boolean
  disabled?: boolean
  onClick: () => void
  title: string
  children: ReactNode
}) {
  return (
    <Button
      type="button"
      variant={active ? "secondary" : "ghost"}
      size="sm"
      className="h-8 min-w-8 shrink-0 px-2"
      disabled={disabled}
      title={title}
      onClick={onClick}
    >
      {children}
    </Button>
  )
}

export function RichTextEditor({
  name,
  initialHtml,
  placeholder = "Write…",
  uploadKind,
  className,
  compact,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [html, setHtml] = useState(initialHtml || "<p></p>")
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    setHtml(initialHtml || "<p></p>")
  }, [initialHtml])

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-primary underline underline-offset-2",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "richtext-inline-img",
        },
      }),
      Placeholder.configure({ placeholder }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: html,
    editorProps: {
      attributes: {
        /** Semantic classes only — avoid Tailwind bracket utilities here (PostCSS can emit invalid nested selectors). */
        class: compact ? "tiptap-root tiptap-root--compact" : "tiptap-root tiptap-root--default",
      },
    },
    onUpdate: ({ editor: ed }) => {
      setHtml(ed.getHTML())
    },
  })

  useEffect(() => {
    if (!editor) return
    const next = initialHtml || "<p></p>"
    const cur = editor.getHTML()
    if (next !== cur && next.replace(/\s/g, "") !== cur.replace(/\s/g, "")) {
      editor.commands.setContent(next, { emitUpdate: false })
      setHtml(editor.getHTML())
    }
  }, [editor, initialHtml])

  const runImage = useCallback(async (file: File | undefined) => {
    if (!file || file.size === 0 || !editor) return
    const fd = new FormData()
    fd.append("file", file)
    fd.append("kind", uploadKind)
    setUploading(true)
    try {
      const result = await uploadEditorImageAction(fd)
      if (result.error) {
        toast.error(result.error)
        return
      }
      const url = result.secureUrl
      if (!url) {
        toast.error("Upload succeeded but no image URL was returned.")
        return
      }
      editor.chain().focus().setImage({ src: url, alt: "" }).run()
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }, [editor, uploadKind])

  const setLink = useCallback(() => {
    if (!editor) return
    const prevUrl = editor.getAttributes("link").href as string | undefined
    const url = window.prompt("Link URL", prevUrl || "https://")
    if (url === null) return
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run()
  }, [editor])

  if (!editor) {
    return (
      <div className="rounded-lg border border-border bg-muted/30 px-3 py-8 text-center text-sm text-muted-foreground">
        Loading editor…
      </div>
    )
  }

  return (
    <div className={cn("space-y-2", className)}>
      <input type="hidden" name={name} value={html} readOnly aria-hidden />

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => runImage(e.target.files?.[0])}
      />

      <div className="flex flex-wrap gap-1 rounded-t-lg border border-b-0 border-border bg-muted/40 p-1">
        <ToolbarBtn
          title="Undo"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
        >
          <Undo2Icon className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Redo"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
        >
          <Redo2Icon className="size-4" />
        </ToolbarBtn>
        <span className="mx-1 w-px self-stretch bg-border" aria-hidden />

        <ToolbarBtn
          title="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <BoldIcon className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <ItalicIcon className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Underline"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Strikethrough"
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <StrikethroughIcon className="size-4" />
        </ToolbarBtn>
        <span className="mx-1 w-px self-stretch bg-border" aria-hidden />

        <ToolbarBtn
          title="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2Icon className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Heading 3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3Icon className="size-4" />
        </ToolbarBtn>
        <span className="mx-1 w-px self-stretch bg-border" aria-hidden />

        <ToolbarBtn
          title="Bullet list"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <ListIcon className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Numbered list"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrderedIcon className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Quote"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <QuoteIcon className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Horizontal rule" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <MinusIcon className="size-4" />
        </ToolbarBtn>
        <span className="mx-1 w-px self-stretch bg-border" aria-hidden />

        <ToolbarBtn
          title="Align left"
          active={editor.isActive({ textAlign: "left" })}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
        >
          <AlignLeftIcon className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Align center"
          active={editor.isActive({ textAlign: "center" })}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
        >
          <AlignCenterIcon className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Align right"
          active={editor.isActive({ textAlign: "right" })}
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
        >
          <AlignRightIcon className="size-4" />
        </ToolbarBtn>
        <span className="mx-1 w-px self-stretch bg-border" aria-hidden />

        <ToolbarBtn title="Link" active={editor.isActive("link")} onClick={setLink}>
          <LinkIcon className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Insert image"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          <ImageIcon className="size-4" />
        </ToolbarBtn>
      </div>

      <div className="rounded-b-lg border border-border bg-background">
        <EditorContent editor={editor} />
      </div>

      <p className="text-xs text-muted-foreground">
        Images upload to Cloudinary ({uploadKind === "blog" ? "portfolio/editor/blog" : "portfolio/editor/projects"}).
        Use the toolbar or paste rich text from elsewhere.
      </p>
    </div>
  )
}
