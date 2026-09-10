import { getProjects, getResumeProfile, getSiteAndNav } from "@/lib/portfolio/queries"
import { resumeText } from "@/lib/portfolio/resume-document"

export async function GET(request: Request) {
  const [profile, projects, { site }] = await Promise.all([getResumeProfile(), getProjects(), getSiteAndNav()])
  const resume = { ...profile, displayName: profile.displayName.trim() || site.name, email: profile.email.trim() || site.email }
  const filename = resume.displayName.replace(/[^a-z0-9-]+/gi, "-").replace(/^-|-$/g, "") || "portfolio"
  return new Response(resumeText(resume, projects, new URL(request.url).origin), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}-resume.txt"`,
      "Cache-Control": "no-store",
    },
  })
}
