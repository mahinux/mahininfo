"use client"

import { DownloadIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

type Props = {
  fileName: string
  vcard: string
}

export function SaveContactButton({ fileName, vcard }: Props) {
  return (
    <Button
      type="button"
      variant="outline"
      className="gap-2"
      onClick={() => {
        const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = fileName
        a.rel = "noopener"
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)
      }}
    >
      <DownloadIcon className="size-4" aria-hidden />
      Save contact
    </Button>
  )
}
