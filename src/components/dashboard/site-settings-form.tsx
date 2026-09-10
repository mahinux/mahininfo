"use client"

import { useState } from "react"
import { toast } from "sonner"
import { NavigationEditor } from "@/components/dashboard/navigation-editor"

import { updateSiteConfigAction } from "@/app/dashboard/actions"
import { FaviconUpload } from "@/components/dashboard/favicon-upload"
import { HeroImageUpload } from "@/components/dashboard/hero-image-upload"
import { LogoUpload } from "@/components/dashboard/logo-upload"
import { SITE_GOOGLE_FONT_OPTIONS, sanitizeGoogleFontFamily } from "@/lib/google-fonts"
import type { SiteConfigRow } from "@/lib/portfolio/queries-admin"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Props = {
  initial: SiteConfigRow
}

const DEFAULT_THEME_COLOR = "#6d28d9"

export function SiteSettingsForm({ initial }: Props) {
  const [useCustomColor, setUseCustomColor] = useState(Boolean(initial.theme_color))
  const [themeColor, setThemeColor] = useState(initial.theme_color || DEFAULT_THEME_COLOR)

  async function action(formData: FormData) {
    const result = await updateSiteConfigAction(formData)
    if (result.error) {
      toast.error(result.error)
      return
    }
    toast.success("Site settings saved")
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <HeroImageUpload
        key={initial.avatar_public_id || "no-avatar"}
        currentPublicId={initial.avatar_public_id}
      />

      <LogoUpload key={initial.logo_public_id || "no-logo"} currentPublicId={initial.logo_public_id} />

      <FaviconUpload
        key={initial.favicon_public_id || "no-favicon"}
        currentPublicId={initial.favicon_public_id}
      />

      <form action={action} className="space-y-8">
        <section className="space-y-4">
          <h2 className="font-heading text-lg font-semibold">Typography & header</h2>
          <div className="space-y-2">
            <Label htmlFor="google_font_family">Site font (Google Fonts)</Label>
            <select
              id="google_font_family"
              name="google_font_family"
              defaultValue={sanitizeGoogleFontFamily(initial.google_font_family)}
              className="flex h-10 w-full max-w-md rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            >
              <option value="">Default (Geist Sans)</option>
              {SITE_GOOGLE_FONT_OPTIONS.map((family) => (
                <option key={family} value={family}>
                  {family}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Applies to the whole public site and dashboard. Only curated families are listed for reliable
              loading.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="theme_color_picker">Theme color</Label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="color"
                id="theme_color_picker"
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value)}
                disabled={!useCustomColor}
                className="h-10 w-14 cursor-pointer rounded-md border border-input bg-transparent p-1 disabled:cursor-not-allowed disabled:opacity-50"
              />
              <Input
                value={useCustomColor ? themeColor : ""}
                onChange={(e) => setThemeColor(e.target.value)}
                disabled={!useCustomColor}
                placeholder={DEFAULT_THEME_COLOR}
                spellCheck={false}
                autoComplete="off"
                maxLength={7}
                className="w-32 font-mono uppercase disabled:opacity-50"
              />
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={!useCustomColor}
                  onChange={(e) => setUseCustomColor(!e.target.checked)}
                />
                Use default violet
              </label>
            </div>
            <input type="hidden" name="theme_color" value={useCustomColor ? themeColor : ""} />
            <p className="text-xs text-muted-foreground leading-relaxed">
              Applies to buttons, links, and highlights across the whole site, in both light and dark mode.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-heading text-lg font-semibold">Identity</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" defaultValue={initial.name} required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="tagline">Tagline</Label>
              <Input id="tagline" name="tagline" defaultValue={initial.tagline} required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={4}
                defaultValue={initial.description}
                required
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="email">Contact email</Label>
              <Input id="email" name="email" type="email" defaultValue={initial.email} required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="avatar_public_id">Hero portrait — public ID (optional manual edit)</Label>
              <Input
                key={initial.avatar_public_id || "avatar-empty"}
                id="avatar_public_id"
                name="avatar_public_id"
                defaultValue={initial.avatar_public_id}
                placeholder="portfolio/abc123"
              />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Updates when you use Upload above. Display uses{" "}
                <code className="rounded bg-muted px-1">NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code>.
              </p>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="logo_public_id">Header logo — public ID (optional manual edit)</Label>
              <Input
                key={initial.logo_public_id || "logo-empty"}
                id="logo_public_id"
                name="logo_public_id"
                defaultValue={initial.logo_public_id}
                placeholder="portfolio/site-logo/abc123"
              />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Updates when you upload or remove the logo above.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-heading text-lg font-semibold">Social & footer</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="linkedin_url">LinkedIn URL</Label>
              <Input id="linkedin_url" name="linkedin_url" defaultValue={initial.linkedin_url} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="github_url">GitHub URL</Label>
              <Input id="github_url" name="github_url" defaultValue={initial.github_url} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="twitter_url">X / Twitter URL</Label>
              <Input id="twitter_url" name="twitter_url" defaultValue={initial.twitter_url} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="footer_note">Footer line</Label>
              <Textarea
                id="footer_note"
                name="footer_note"
                rows={2}
                defaultValue={initial.footer_note}
                placeholder="Shown after the copyright year and name."
              />
            </div>
          </div>
        </section>

        <NavigationEditor initial={initial.nav_items ?? []} />

        <Button type="submit">Save changes</Button>
      </form>
    </div>
  )
}
