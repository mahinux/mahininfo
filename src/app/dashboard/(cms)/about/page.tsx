import { ResumeProfileForm } from "@/components/dashboard/resume-profile-form"
import { fallbackResumeProfile } from "@/content/resume-fallback"
import { fetchResumeProfileRow } from "@/lib/portfolio/queries-admin"

export default async function DashboardAboutPage() {
  const row = await fetchResumeProfileRow()
  const initial = row
    ? (({ updated_at: _u, ...rest }) => rest)(row)
    : fallbackResumeProfile

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">About / resume</h1>
        <p className="mt-2 text-muted-foreground">
          Content for the public About page: photo, contact, summary, experience, education, certifications, and
          skills. Save applies immediately after upload or when you click Save resume.
        </p>
      </div>
      <ResumeProfileForm key={row?.updated_at ?? "fallback"} initial={initial} />
    </div>
  )
}
