"use client"

import { useRouter } from "next/navigation"

type Option = { path: string; label: string; group: string }

export function SeoPagePicker({
  groups,
  options,
  selectedPath,
}: {
  groups: string[]
  options: Option[]
  selectedPath: string
}) {
  const router = useRouter()

  return (
    <select
      aria-label="Choose page to edit"
      value={selectedPath}
      onChange={(e) => router.push(`/dashboard/seo?page=${encodeURIComponent(e.target.value)}`)}
      className="flex h-10 w-full max-w-md rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
    >
      {groups.map((group) => (
        <optgroup key={group} label={group}>
          {options
            .filter((o) => o.group === group)
            .map((o) => (
              <option key={o.path} value={o.path}>
                {o.label}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  )
}
