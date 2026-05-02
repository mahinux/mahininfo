import type {
  ResumeCertification,
  ResumeEducation,
  ResumeJobExperience,
  ResumePublic,
  ResumeSkillCategory,
  ResumeSocialLink,
} from "@/lib/portfolio/resume-types"

type ResumeDbRow = {
  resume_photo_public_id?: string | null
  display_name?: string | null
  headline?: string | null
  about_text?: string | null
  location?: string | null
  phone?: string | null
  email?: string | null
  social_profiles?: unknown
  education?: unknown
  certifications?: unknown
  skill_sets?: unknown
  job_experience?: unknown
}

function parseSocialProfiles(raw: unknown): ResumeSocialLink[] {
  if (!Array.isArray(raw)) return []
  const out: ResumeSocialLink[] = []
  for (const item of raw) {
    if (!item || typeof item !== "object") continue
    const label = String((item as { label?: unknown }).label ?? "").trim()
    const url = String((item as { url?: unknown }).url ?? "").trim()
    if (!label || !url) continue
    out.push({ label, url })
  }
  return out
}

function parseEducation(raw: unknown): ResumeEducation[] {
  if (!Array.isArray(raw)) return []
  const out: ResumeEducation[] = []
  for (const item of raw) {
    if (!item || typeof item !== "object") continue
    out.push({
      institution: String((item as { institution?: unknown }).institution ?? "").trim(),
      credential: String((item as { credential?: unknown }).credential ?? "").trim(),
      period: String((item as { period?: unknown }).period ?? "").trim(),
      details: String((item as { details?: unknown }).details ?? "").trim(),
    })
  }
  return out
}

function parseCertifications(raw: unknown): ResumeCertification[] {
  if (!Array.isArray(raw)) return []
  const out: ResumeCertification[] = []
  for (const item of raw) {
    if (!item || typeof item !== "object") continue
    out.push({
      name: String((item as { name?: unknown }).name ?? "").trim(),
      issuer: String((item as { issuer?: unknown }).issuer ?? "").trim(),
      date: String((item as { date?: unknown }).date ?? "").trim(),
      url: String((item as { url?: unknown }).url ?? "").trim(),
    })
  }
  return out
}

function parseSkillSets(raw: unknown): ResumeSkillCategory[] {
  if (!Array.isArray(raw)) return []
  const out: ResumeSkillCategory[] = []
  for (const item of raw) {
    if (!item || typeof item !== "object") continue
    const category = String((item as { category?: unknown }).category ?? "").trim()
    const skillsRaw = (item as { skills?: unknown }).skills
    const skills = Array.isArray(skillsRaw)
      ? skillsRaw.map((s) => String(s).trim()).filter(Boolean)
      : []
    if (!category && skills.length === 0) continue
    out.push({ category, skills })
  }
  return out
}

function parseJobExperience(raw: unknown): ResumeJobExperience[] {
  if (!Array.isArray(raw)) return []
  const out: ResumeJobExperience[] = []
  for (const item of raw) {
    if (!item || typeof item !== "object") continue
    const highlightsRaw = (item as { highlights?: unknown }).highlights
    const highlights = Array.isArray(highlightsRaw)
      ? highlightsRaw.map((h) => String(h).trim()).filter(Boolean)
      : []
    out.push({
      company: String((item as { company?: unknown }).company ?? "").trim(),
      title: String((item as { title?: unknown }).title ?? "").trim(),
      location: String((item as { location?: unknown }).location ?? "").trim(),
      start: String((item as { start?: unknown }).start ?? "").trim(),
      end: String((item as { end?: unknown }).end ?? "").trim(),
      current: Boolean((item as { current?: unknown }).current),
      highlights,
    })
  }
  return out
}

export function mapResumeDbRowToPublic(row: ResumeDbRow): ResumePublic {
  return {
    resumePhotoPublicId: typeof row.resume_photo_public_id === "string" ? row.resume_photo_public_id : "",
    displayName: typeof row.display_name === "string" ? row.display_name : "",
    headline: typeof row.headline === "string" ? row.headline : "",
    aboutText: typeof row.about_text === "string" ? row.about_text : "",
    location: typeof row.location === "string" ? row.location : "",
    phone: typeof row.phone === "string" ? row.phone : "",
    email: typeof row.email === "string" ? row.email : "",
    socialProfiles: parseSocialProfiles(row.social_profiles),
    education: parseEducation(row.education),
    certifications: parseCertifications(row.certifications),
    skillSets: parseSkillSets(row.skill_sets),
    jobExperience: parseJobExperience(row.job_experience),
  }
}
