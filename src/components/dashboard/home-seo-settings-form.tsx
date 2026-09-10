"use client"

import Link from "next/link"
import { toast } from "sonner"

import { updateHomePageAndSeoAction } from "@/app/dashboard/actions"
import { parseHomePageJson } from "@/lib/portfolio/home-page"
import type { SiteConfigRow } from "@/lib/portfolio/queries-admin"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Props = {
  initial: SiteConfigRow
}

export function HomeSeoSettingsForm({ initial }: Props) {
  const home = parseHomePageJson(initial.home_page)

  async function action(formData: FormData) {
    const result = await updateHomePageAndSeoAction(formData)
    if (result.error) {
      toast.error(result.error)
      return
    }
    toast.success("Home page & SEO saved")
  }

  return (
    <form action={action} className="mx-auto max-w-2xl space-y-10">
      <section className="space-y-4">
        <h2 className="font-heading text-lg font-semibold">Projects page (/projects)</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Visible heading and intro on the projects listing. Meta title, description, and social preview live
          in <Link href="/dashboard/seo" className="underline">SEO</Link>.
        </p>
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="projects_list_kicker">Eyebrow / kicker</Label>
            <Input
              id="projects_list_kicker"
              name="projects_list_kicker"
              defaultValue={home.projectsListing.kicker}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="projects_list_title">Title</Label>
            <Input
              id="projects_list_title"
              name="projects_list_title"
              defaultValue={home.projectsListing.title}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="projects_list_description">Description</Label>
            <Textarea
              id="projects_list_description"
              name="projects_list_description"
              rows={4}
              defaultValue={home.projectsListing.description}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-lg font-semibold">Blog page (/blog)</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Visible heading and intro on the blog listing. Meta title, description, and social preview live
          in <Link href="/dashboard/seo" className="underline">SEO</Link>.
        </p>
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="blog_list_kicker">Eyebrow / kicker</Label>
            <Input id="blog_list_kicker" name="blog_list_kicker" defaultValue={home.blogListing.kicker} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="blog_list_title">Title</Label>
            <Input id="blog_list_title" name="blog_list_title" defaultValue={home.blogListing.title} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="blog_list_description">Description</Label>
            <Textarea
              id="blog_list_description"
              name="blog_list_description"
              rows={4}
              defaultValue={home.blogListing.description}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-lg font-semibold">Home page copy</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Edit the title and description beneath your portrait. Leave the hero description blank to use
          the site-wide description from Identity above. Leave the contact paragraph blank to hide it.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="hero_title">Hero title below the portrait</Label>
            <Input id="hero_title" name="hero_title" defaultValue={home.heroTitle} required />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="hero_intro">Hero description below the title</Label>
            <Textarea
              id="hero_intro"
              name="hero_intro"
              rows={3}
              defaultValue={home.heroIntro}
              placeholder="Overrides site description under the hero when filled."
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="hero_contact_text">Contact paragraph</Label>
            <Textarea id="hero_contact_text" name="hero_contact_text" rows={2} defaultValue={home.heroContactText} placeholder="Leave empty to hide the contact line." />
            <p className="text-xs text-muted-foreground">Your contact email from Identity appears as an underlined link after this text.</p>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="selected_work_title">Selected work — title</Label>
            <Input id="selected_work_title" name="selected_work_title" defaultValue={home.selectedWorkTitle} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="selected_work_description">Selected work — description</Label>
            <Textarea
              id="selected_work_description"
              name="selected_work_description"
              rows={2}
              defaultValue={home.selectedWorkDescription}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="writing_title">Writing — title</Label>
            <Input id="writing_title" name="writing_title" defaultValue={home.writingTitle} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="writing_description">Writing — description</Label>
            <Textarea
              id="writing_description"
              name="writing_description"
              rows={2}
              defaultValue={home.writingDescription}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="meeting_embed_code">Meeting booking embed code</Label>
            <Textarea
              id="meeting_embed_code"
              name="meeting_embed_code"
              rows={6}
              maxLength={20000}
              defaultValue={home.meetingEmbedCode}
              placeholder="Paste your booking URL, iframe embed, or Calendly inline embed code."
              spellCheck={false}
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">Only the booking widget appears on your site. Paste an HTTPS booking URL, an iframe, or Calendly inline embed code. Leave empty to hide the widget.</p>
          </div>
        </div>
      </section>

      <Button type="submit">Save home &amp; listings</Button>
    </form>
  )
}
