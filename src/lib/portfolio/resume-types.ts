export type ResumeSocialLink = {
  label: string
  url: string
}

export type ResumeEducation = {
  institution: string
  credential: string
  period: string
  details: string
}

export type ResumeCertification = {
  name: string
  issuer: string
  date: string
  url: string
}

export type ResumeSkillCategory = {
  category: string
  skills: string[]
}

export type ResumeJobExperience = {
  company: string
  title: string
  location: string
  start: string
  end: string
  current: boolean
  highlights: string[]
}

export type ResumePublic = {
  resumePhotoPublicId: string
  displayName: string
  headline: string
  aboutText: string
  location: string
  phone: string
  email: string
  socialProfiles: ResumeSocialLink[]
  education: ResumeEducation[]
  certifications: ResumeCertification[]
  skillSets: ResumeSkillCategory[]
  jobExperience: ResumeJobExperience[]
}
