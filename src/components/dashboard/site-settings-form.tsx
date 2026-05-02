"use client"

import { toast } from "sonner"

import { updateSiteConfigAction } from "@/app/dashboard/actions"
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

export function SiteSettingsForm({ initial }: Props) {
  const navJson = JSON.stringify(initial.nav_items ?? [], null, 2)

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

        <section className="space-y-4">
          <h2 className="font-heading text-lg font-semibold">Header navigation</h2>
          <p className="text-sm text-muted-foreground">
            JSON array of objects with <code className="rounded bg-muted px-1">href</code> and{" "}
            <code className="rounded bg-muted px-1">label</code> keys (same shape as the default).
          </p>
          <div className="space-y-2">
            <Label htmlFor="nav_items">nav_items</Label>
            <Textarea id="nav_items" name="nav_items" rows={10} defaultValue={navJson} spellCheck={false} />
          </div>
        </section>

        <Button type="submit">Save changes</Button>
      </form>
    </div>
  )
}
