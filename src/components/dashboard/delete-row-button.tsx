"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import type { ActionResult } from "@/app/dashboard/actions"
import { Button } from "@/components/ui/button"

type Props = {
  id: string
  label: string
  action: (id: string) => Promise<ActionResult>
}

export function DeleteRowButton({ id, label, action }: Props) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function onClick() {
    if (!window.confirm(`Delete “${label}”? This cannot be undone.`)) return
    setPending(true)
    try {
      const result = await action(id)
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success("Deleted")
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  return (
    <Button type="button" variant="destructive" size="sm" disabled={pending} onClick={onClick}>
      {pending ? "Deleting…" : "Delete"}
    </Button>
  )
}
