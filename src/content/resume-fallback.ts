import type { ResumePublic } from "@/lib/portfolio/resume-types"

export const fallbackResumeProfile: ResumePublic = {
  resumePhotoPublicId: "",
  displayName: "Mahin",
  headline: "AI-driven product designer & builder",
  aboutText:
    "I bring UX research and systems thinking to AI-native products—from discovery and prototyping to shipping trustworthy interfaces alongside engineering.",
  location: "Available worldwide · Remote",
  phone: "",
  email: "hello@example.com",
  socialProfiles: [
    { label: "LinkedIn", url: "https://linkedin.com" },
    { label: "GitHub", url: "https://github.com" },
    { label: "X / Twitter", url: "https://twitter.com" },
  ],
  education: [
    {
      institution: "Example University",
      credential: "B.A. Design / HCI",
      period: "2016 — 2020",
      details: "Focus on human–computer interaction and qualitative research.",
    },
  ],
  certifications: [
    { name: "Example UX Certificate", issuer: "Industry Body", date: "2024", url: "" },
  ],
  skillSets: [
    {
      category: "Product & design",
      skills: ["UX research", "Design systems", "Prototyping", "Workshops"],
    },
    {
      category: "Build",
      skills: ["React", "Next.js", "AI UX patterns", "Design–dev collaboration"],
    },
  ],
  jobExperience: [
    {
      company: "Example Corp",
      title: "Senior Product Designer",
      location: "Remote",
      start: "2022",
      end: "",
      current: true,
      highlights: [
        "Led end-to-end UX for AI-assisted workflows.",
        "Partnered with engineers on evaluation UX and guardrails.",
      ],
    },
    {
      company: "Earlier Studio",
      title: "Product Designer",
      location: "Hybrid",
      start: "2019",
      end: "2022",
      current: false,
      highlights: ["Shipped design system adoption across squads."],
    },
  ],
}
