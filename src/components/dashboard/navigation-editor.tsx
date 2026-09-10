"use client"

import { useState } from "react"
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"
import type { NavItem } from "@/lib/portfolio/types"
import { HEADER_MENU_LIMIT, navigationIcons } from "@/lib/portfolio/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function NavigationEditor({ initial }: { initial: NavItem[] }) {
  const [items, setItems] = useState(initial)
  function update(index: number, changes: Partial<NavItem>) {
    setItems((items) => items.map((item, i) => i === index ? { ...item, ...changes } : item))
  }
  function move(index: number, direction: number) {
    setItems((items) => {
      const next = [...items]
      ;[next[index], next[index + direction]] = [next[index + direction], next[index]]
      return next
    })
  }
  return (
    <section className="space-y-4">
      <h2 className="font-heading text-lg font-semibold">Header menu & social icons</h2>
      <p className="text-sm text-muted-foreground">The header shows the first {HEADER_MENU_LIMIT} text links plus your social icons. Reorder links to choose which appear. Additional text links remain available in the footer.</p>
      <p className="text-sm text-muted-foreground">Add text links or choose a social icon. The label is also used for accessibility. Existing social URLs below appear automatically unless you add the same platform here.</p>
      <input type="hidden" name="nav_items" value={JSON.stringify(items)} />
      {items.map((item, index) => (
        <div key={index} className="space-y-3 rounded-lg border p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`nav-label-${index}`}>Label</Label>
              <Input id={`nav-label-${index}`} value={item.label} required onChange={(event) => update(index, { label: event.target.value })} placeholder="Designs or LinkedIn" />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`nav-icon-${index}`}>Display as</Label>
              <select id={`nav-icon-${index}`} value={item.icon ?? ""}
                onChange={(event) => update(index, { icon: event.target.value as NavItem["icon"] || undefined })}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm">
                <option value="">Text menu item</option>
                {navigationIcons.map((icon) => <option key={icon} value={icon}>{icon === "twitter" ? "X / Twitter" : icon.charAt(0).toUpperCase() + icon.slice(1)} icon</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`nav-href-${index}`}>Link</Label>
            <Input id={`nav-href-${index}`} value={item.href} required onChange={(event) => update(index, { href: event.target.value })} placeholder="/projects or https://dribbble.com/yourname" />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" aria-label={`Move ${item.label || 'item'} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp className="size-4" /></Button>
            <Button type="button" variant="outline" size="sm" aria-label={`Move ${item.label || 'item'} down`} disabled={index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown className="size-4" /></Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setItems((items) => items.filter((_, i) => i !== index))}><Trash2 className="size-4" /> Remove</Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => setItems((items) => [...items, { label: "", href: "" }])}><Plus className="size-4" /> Add menu item or social icon</Button>
    </section>
  )
}
