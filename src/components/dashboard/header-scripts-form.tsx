"use client"

import { useState } from "react"
import { toast } from "sonner"

import { saveHeadScriptsAction } from "@/app/dashboard/actions"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function HeaderScriptsForm({ initial }: { initial: string }) {
  const [pending, setPending] = useState(false)

  async function save(form: FormData) {
    setPending(true)
    try {
      const result = await saveHeadScriptsAction(form)
      if (result.error) toast.error(result.error)
      else toast.success("Header scripts saved")
    } catch {
      toast.error("Could not save. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form action={save} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="head-scripts">Header scripts</Label>
        <Textarea
          id="head-scripts"
          name="head_scripts"
          rows={8}
          maxLength={20000}
          defaultValue={initial}
          placeholder={`<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag('js', new Date());\n  gtag('config', 'G-XXXXXXX');\n</script>`}
          spellCheck={false}
          className="font-mono text-sm"
        />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Paste <code className="rounded bg-muted px-1">&lt;script&gt;</code> tags from Google Analytics, Google
          Tag Manager, Meta Pixel, or similar tools — every page loads them. This code runs unmodified for every
          visitor, so only paste snippets from sources you trust.
        </p>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save header scripts"}
      </Button>
    </form>
  )
}
