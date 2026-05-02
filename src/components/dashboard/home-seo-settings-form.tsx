"use client"

import { toast } from "sonner"

import { updateHomePageAndSeoAction } from "@/app/dashboard/actions"
import { FeaturedImageField } from "@/components/dashboard/featured-image-field"
import { parseHomePageJson } from "@/lib/portfolio/home-page"
import type { SiteConfigRow } from "@/lib/portfolio/queries-admin"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Props = {
  initial: SiteConfigRow
  cloudinaryCloudName: string
}

export function HomeSeoSettingsForm({ initial, cloudinaryCloudName }: Props) {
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
          Visible heading and intro on the projects listing. Meta title and description for SEO are below
          under “Projects listing”.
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
          Visible heading and intro on the blog listing. Meta fields are under “Blog listing”.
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
          Leave a field empty to use the built-in default for that line. Hero intro: leave blank to use the
          site-wide description from Identity above.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="hero_badge">Hero badge</Label>
            <Input id="hero_badge" name="hero_badge" defaultValue={home.heroBadge} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="hero_heading_lead">Hero heading (first line)</Label>
            <Input id="hero_heading_lead" name="hero_heading_lead" defaultValue={home.heroHeadingLead} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="hero_heading_highlight">Hero heading (highlight)</Label>
            <Input
              id="hero_heading_highlight"
              name="hero_heading_highlight"
              defaultValue={home.heroHeadingHighlight}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="hero_intro">Hero intro (optional)</Label>
            <Textarea
              id="hero_intro"
              name="hero_intro"
              rows={3}
              defaultValue={home.heroIntro}
              placeholder="Overrides site description under the hero when filled."
            />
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
            <Label htmlFor="calendly_title">Calendly section — title</Label>
            <Input id="calendly_title" name="calendly_title" defaultValue={home.calendlyTitle} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="calendly_description">Calendly section — description</Label>
            <Textarea
              id="calendly_description"
              name="calendly_description"
              rows={3}
              defaultValue={home.calendlyDescription}
            />
          </div>
        </div>
      </section>

      <SeoBlock
        title="Home (/)"
        description="Meta title and description for the landing page."
        namePrefix="seo_home"
        initialTitle={initial.seo_home_title}
        initialDesc={initial.seo_home_description}
        initialOg={initial.seo_home_og_public_id}
        seoSlot="home"
        cloudinaryCloudName={cloudinaryCloudName}
      />

      <SeoBlock
        title="Projects listing (/projects)"
        namePrefix="seo_projects"
        initialTitle={initial.seo_projects_title}
        initialDesc={initial.seo_projects_description}
        initialOg={initial.seo_projects_og_public_id}
        seoSlot="projects"
        cloudinaryCloudName={cloudinaryCloudName}
      />

      <SeoBlock
        title="Blog listing (/blog)"
        namePrefix="seo_blog"
        initialTitle={initial.seo_blog_title}
        initialDesc={initial.seo_blog_description}
        initialOg={initial.seo_blog_og_public_id}
        seoSlot="blog"
        cloudinaryCloudName={cloudinaryCloudName}
      />

      <SeoBlock
        title="About (/about)"
        namePrefix="seo_about"
        initialTitle={initial.seo_about_title}
        initialDesc={initial.seo_about_description}
        initialOg={initial.seo_about_og_public_id}
        seoSlot="about"
        cloudinaryCloudName={cloudinaryCloudName}
      />

      <Button type="submit">Save home &amp; page SEO</Button>
    </form>
  )
}

function SeoBlock({
  title,
  description,
  namePrefix,
  initialTitle,
  initialDesc,
  initialOg,
  seoSlot,
  cloudinaryCloudName,
}: {
  title: string
  description?: string
  namePrefix: string
  initialTitle: string
  initialDesc: string
  initialOg: string
  seoSlot: "home" | "projects" | "blog" | "about"
  cloudinaryCloudName: string
}) {
  return (
    <section className="space-y-4 rounded-xl border border-border/80 bg-muted/15 p-4 sm:p-5">
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      <div className="space-y-2">
        <Label htmlFor={`${namePrefix}_title`}>Meta title</Label>
        <Input id={`${namePrefix}_title`} name={`${namePrefix}_title`} defaultValue={initialTitle} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${namePrefix}_description`}>Meta description</Label>
        <Textarea
          id={`${namePrefix}_description`}
          name={`${namePrefix}_description`}
          rows={3}
          defaultValue={initialDesc}
        />
      </div>
      <FeaturedImageField
        target="site_seo"
        seoSlot={seoSlot}
        formFieldName={`${namePrefix}_og_public_id`}
        initialPublicId={initialOg}
        cloudinaryCloudName={cloudinaryCloudName}
      />
    </section>
  )
}
