"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { PlusIcon, Trash2Icon } from "lucide-react"

import { saveResumeProfileAction } from "@/app/dashboard/actions"
import type {
  ResumeCertification,
  ResumeEducation,
  ResumeJobExperience,
  ResumePublic,
  ResumeSkillCategory,
  ResumeSocialLink,
} from "@/lib/portfolio/resume-types"
import { ResumePhotoUpload } from "@/components/dashboard/resume-photo-upload"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Props = {
  initial: ResumePublic
}

export function ResumeProfileForm({ initial }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [p, setP] = useState<ResumePublic>(initial)

  async function onSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const result = await saveResumeProfileAction(p)
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success("Resume saved")
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <ResumePhotoUpload key={p.resumePhotoPublicId || "no-resume-photo"} currentPublicId={p.resumePhotoPublicId} />

      <form onSubmit={onSave} className="space-y-10">
      <section className="space-y-4">
        <h2 className="font-heading text-lg font-semibold">Basics</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="displayName">Name</Label>
            <Input
              id="displayName"
              value={p.displayName}
              onChange={(e) => setP({ ...p, displayName: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="headline">Headline</Label>
            <Input
              id="headline"
              value={p.headline}
              onChange={(e) => setP({ ...p, headline: e.target.value })}
              placeholder="Role · focus areas"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="aboutText">About me</Label>
            <Textarea
              id="aboutText"
              rows={8}
              value={p.aboutText}
              onChange={(e) => setP({ ...p, aboutText: e.target.value })}
              placeholder="Summary, approach, what you're looking for…"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={p.location}
              onChange={(e) => setP({ ...p, location: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={p.phone}
              onChange={(e) => setP({ ...p, phone: e.target.value })}
              placeholder="+1 …"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={p.email}
              onChange={(e) => setP({ ...p, email: e.target.value })}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="resume_public_id">Photo — Cloudinary public ID (optional manual edit)</Label>
            <Input
              id="resume_public_id"
              value={p.resumePhotoPublicId}
              onChange={(e) => setP({ ...p, resumePhotoPublicId: e.target.value })}
              placeholder="portfolio/resume/…"
            />
          </div>
        </div>
      </section>

      <RepeatSocialLinks list={p.socialProfiles} setList={(socialProfiles) => setP({ ...p, socialProfiles })} />

      <RepeatEducation list={p.education} setList={(education) => setP({ ...p, education })} />

      <RepeatCertifications list={p.certifications} setList={(certifications) => setP({ ...p, certifications })} />

      <RepeatSkillSets list={p.skillSets} setList={(skillSets) => setP({ ...p, skillSets })} />

      <RepeatJobs list={p.jobExperience} setList={(jobExperience) => setP({ ...p, jobExperience })} />

      <Button type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save resume"}
      </Button>
      </form>
    </div>
  )
}

function RepeatSocialLinks({
  list,
  setList,
}: {
  list: ResumeSocialLink[]
  setList: (v: ResumeSocialLink[]) => void
}) {
  function add() {
    setList([...list, { label: "", url: "" }])
  }
  function remove(i: number) {
    setList(list.filter((_, j) => j !== i))
  }
  function patch(i: number, row: ResumeSocialLink) {
    setList(list.map((x, j) => (j === i ? row : x)))
  }
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold">Social profiles</h2>
        <Button type="button" variant="outline" size="sm" className="gap-1" onClick={add}>
          <PlusIcon className="size-4" /> Add
        </Button>
      </div>
      <div className="space-y-3">
        {list.map((row, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-lg border border-border/80 p-3 sm:flex-row sm:items-end">
            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Label</Label>
                <Input value={row.label} onChange={(e) => patch(i, { ...row, label: e.target.value })} placeholder="LinkedIn" />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label className="text-xs">URL</Label>
                <Input value={row.url} onChange={(e) => patch(i, { ...row, url: e.target.value })} placeholder="https://…" />
              </div>
            </div>
            <Button type="button" variant="ghost" size="icon" className="shrink-0 text-muted-foreground" onClick={() => remove(i)}>
              <Trash2Icon className="size-4" />
            </Button>
          </div>
        ))}
      </div>
    </section>
  )
}

function RepeatEducation({
  list,
  setList,
}: {
  list: ResumeEducation[]
  setList: (v: ResumeEducation[]) => void
}) {
  function add() {
    setList([...list, { institution: "", credential: "", period: "", details: "" }])
  }
  function remove(i: number) {
    setList(list.filter((_, j) => j !== i))
  }
  function patch(i: number, row: ResumeEducation) {
    setList(list.map((x, j) => (j === i ? row : x)))
  }
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold">Education</h2>
        <Button type="button" variant="outline" size="sm" className="gap-1" onClick={add}>
          <PlusIcon className="size-4" /> Add
        </Button>
      </div>
      <div className="space-y-4">
        {list.map((row, i) => (
          <div key={i} className="relative space-y-2 rounded-lg border border-border/80 p-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 text-muted-foreground"
              onClick={() => remove(i)}
            >
              <Trash2Icon className="size-4" />
            </Button>
            <div className="grid gap-2 pr-10 sm:grid-cols-2">
              <Input value={row.institution} onChange={(e) => patch(i, { ...row, institution: e.target.value })} placeholder="School" />
              <Input value={row.credential} onChange={(e) => patch(i, { ...row, credential: e.target.value })} placeholder="Degree / program" />
              <Input value={row.period} onChange={(e) => patch(i, { ...row, period: e.target.value })} placeholder="2018 — 2022" />
              <div className="sm:col-span-2">
                <Textarea value={row.details} onChange={(e) => patch(i, { ...row, details: e.target.value })} placeholder="Details (optional)" rows={2} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function RepeatCertifications({
  list,
  setList,
}: {
  list: ResumeCertification[]
  setList: (v: ResumeCertification[]) => void
}) {
  function add() {
    setList([...list, { name: "", issuer: "", date: "", url: "" }])
  }
  function remove(i: number) {
    setList(list.filter((_, j) => j !== i))
  }
  function patch(i: number, row: ResumeCertification) {
    setList(list.map((x, j) => (j === i ? row : x)))
  }
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold">Certifications</h2>
        <Button type="button" variant="outline" size="sm" className="gap-1" onClick={add}>
          <PlusIcon className="size-4" /> Add
        </Button>
      </div>
      <div className="space-y-4">
        {list.map((row, i) => (
          <div key={i} className="relative space-y-2 rounded-lg border border-border/80 p-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 text-muted-foreground"
              onClick={() => remove(i)}
            >
              <Trash2Icon className="size-4" />
            </Button>
            <div className="grid gap-2 pr-10 sm:grid-cols-2">
              <Input value={row.name} onChange={(e) => patch(i, { ...row, name: e.target.value })} placeholder="Certificate name" />
              <Input value={row.issuer} onChange={(e) => patch(i, { ...row, issuer: e.target.value })} placeholder="Issuer" />
              <Input value={row.date} onChange={(e) => patch(i, { ...row, date: e.target.value })} placeholder="2025" />
              <Input value={row.url} onChange={(e) => patch(i, { ...row, url: e.target.value })} placeholder="https://… (optional)" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function RepeatSkillSets({
  list,
  setList,
}: {
  list: ResumeSkillCategory[]
  setList: (v: ResumeSkillCategory[]) => void
}) {
  function add() {
    setList([...list, { category: "", skills: [] }])
  }
  function remove(i: number) {
    setList(list.filter((_, j) => j !== i))
  }
  function patch(i: number, row: ResumeSkillCategory) {
    setList(list.map((x, j) => (j === i ? row : x)))
  }
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold">Skill sets</h2>
        <Button type="button" variant="outline" size="sm" className="gap-1" onClick={add}>
          <PlusIcon className="size-4" /> Add category
        </Button>
      </div>
      <div className="space-y-4">
        {list.map((row, i) => (
          <div key={i} className="relative space-y-2 rounded-lg border border-border/80 p-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 text-muted-foreground"
              onClick={() => remove(i)}
            >
              <Trash2Icon className="size-4" />
            </Button>
            <div className="space-y-2 pr-10">
              <Input value={row.category} onChange={(e) => patch(i, { ...row, category: e.target.value })} placeholder="Category (e.g. Design)" />
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Skills (comma-separated)</Label>
                <Input
                  value={row.skills.join(", ")}
                  onChange={(e) =>
                    patch(i, {
                      ...row,
                      skills: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Figma, Research, Workshops"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function RepeatJobs({
  list,
  setList,
}: {
  list: ResumeJobExperience[]
  setList: (v: ResumeJobExperience[]) => void
}) {
  function add() {
    setList([
      ...list,
      { company: "", title: "", location: "", start: "", end: "", current: false, highlights: [] },
    ])
  }
  function remove(i: number) {
    setList(list.filter((_, j) => j !== i))
  }
  function patch(i: number, row: ResumeJobExperience) {
    setList(list.map((x, j) => (j === i ? row : x)))
  }
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold">Job experience</h2>
        <Button type="button" variant="outline" size="sm" className="gap-1" onClick={add}>
          <PlusIcon className="size-4" /> Add role
        </Button>
      </div>
      <div className="space-y-6">
        {list.map((row, i) => (
          <div key={i} className="relative space-y-3 rounded-lg border border-border/80 p-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 text-muted-foreground"
              onClick={() => remove(i)}
            >
              <Trash2Icon className="size-4" />
            </Button>
            <div className="grid gap-2 pr-10 sm:grid-cols-2">
              <Input value={row.company} onChange={(e) => patch(i, { ...row, company: e.target.value })} placeholder="Company" />
              <Input value={row.title} onChange={(e) => patch(i, { ...row, title: e.target.value })} placeholder="Job title" />
              <Input value={row.location} onChange={(e) => patch(i, { ...row, location: e.target.value })} placeholder="Location" />
              <Input value={row.start} onChange={(e) => patch(i, { ...row, start: e.target.value })} placeholder="Start (e.g. 2021)" />
              <Input value={row.end} onChange={(e) => patch(i, { ...row, end: e.target.value })} placeholder="End (or leave if current)" disabled={row.current} />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={row.current}
                  onChange={(e) => patch(i, { ...row, current: e.target.checked, end: e.target.checked ? "" : row.end })}
                />
                Current role
              </label>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Highlights (one per line)</Label>
              <Textarea
                rows={4}
                value={row.highlights.join("\n")}
                onChange={(e) =>
                  patch(i, {
                    ...row,
                    highlights: e.target.value
                      .split("\n")
                      .map((l) => l.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Impact, scope, tools…"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
