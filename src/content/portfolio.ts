import { defaultHomePageCopy, emptyPageSeo } from "@/lib/portfolio/home-page"
import type { BlogPost, NavItem, Project, SitePublic } from "@/lib/portfolio/types"

export type { BlogPost, NavItem, Project, SitePublic } from "@/lib/portfolio/types"

/** Used when Supabase env vars are missing or queries fail. */
export const fallbackSite: SitePublic = {
  name: "Mahin",
  tagline: "AI-driven product designer & builder",
  description:
    "UX roots, shipping AI-native products—from research and systems to prompts, prototypes, and production interfaces.",
  email: "hello@example.com",
  links: {
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    twitter: "https://twitter.com",
  },
  footerNote: "Crafted with Next.js and shadcn/ui.",
  avatarPublicId: "",
  logoPublicId: "",
  googleFontFamily: "",
  homePage: { ...defaultHomePageCopy },
  pageSeo: emptyPageSeo(),
}

export const fallbackNav: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
]

export const fallbackProjects: Project[] = [
  {
    slug: "copilot-onboarding",
    title: "Copilot onboarding flow",
    summary:
      "Research-backed onboarding for an AI assistant: progressive disclosure, trust cues, and recoverable failures.",
    summaryHtml: "",
    tags: ["UX research", "AI UX", "Design systems"],
    year: "2025",
    href: "#",
    featuredImagePublicId: "",
    metaTitle: "",
    metaDescription: "",
  },
  {
    slug: "prompt-studio",
    title: "Prompt Studio",
    summary:
      "Internal tool for drafting, versioning, and evaluating prompts with designers and engineers in one loop.",
    summaryHtml: "",
    tags: ["Product design", "React", "LLM tooling"],
    year: "2025",
    href: "#",
    featuredImagePublicId: "",
    metaTitle: "",
    metaDescription: "",
  },
  {
    slug: "semantic-search",
    title: "Semantic search redesign",
    summary:
      "End-to-end UX for embeddings-powered search: empty states, relevance feedback, and transparent AI behavior.",
    summaryHtml: "",
    tags: ["Information architecture", "Prototyping"],
    year: "2024",
    href: "#",
    featuredImagePublicId: "",
    metaTitle: "",
    metaDescription: "",
  },
  {
    slug: "design-to-code",
    title: "Design tokens → code pipeline",
    summary:
      "Bridged Figma variables and a component library so shipped UI stays faithful without manual handoff.",
    summaryHtml: "",
    tags: ["Design ops", "Frontend"],
    year: "2024",
    href: "#",
    featuredImagePublicId: "",
    metaTitle: "",
    metaDescription: "",
  },
]

export const fallbackPosts: BlogPost[] = [
  {
    slug: "from-frames-to-feedback-loops",
    title: "From frames to feedback loops",
    date: "2026-04-12",
    excerpt:
      "Why the best AI products treat design as continuous calibration—not a wireframe handoff.",
    readingMinutes: 6,
    featuredImagePublicId: "",
    metaTitle: "",
    metaDescription: "",
    bodyHtml: "",
    paragraphs: [
      "When interfaces depend on models, the ‘final design’ is a moving target. Static mocks still matter for alignment, but the durable artifact is the feedback loop: how you observe behavior, label failures, and tighten the product.",
      "As a designer moving into building, I optimize for three things: observable interactions (logs and traces designers can read), evaluation hooks (human review where it matters), and UI that admits uncertainty—loading, citations, retries—without feeling broken.",
      "If you are transitioning too, borrow from UX: scenario depth, edge-case empathy, and narrative clarity. Those skills translate directly into better prompts, better guardrails, and better shipped experiences.",
    ],
  },
  {
    slug: "designing-for-model-failure",
    title: "Designing for model failure",
    date: "2026-03-02",
    excerpt:
      "Patterns that keep trust when outputs are wrong: recovery paths, scoped autonomy, and explainability.",
    readingMinutes: 8,
    featuredImagePublicId: "",
    metaTitle: "",
    metaDescription: "",
    bodyHtml: "",
    paragraphs: [
      "Users forgive imperfect AI when the product helps them recover fast. That means predictable failure modes: timeouts, refusals, and partial answers should each map to a clear next step.",
      "Scoped autonomy helps—let people steer intensity (short vs deep answer), constrain inputs (templates), and rewind (edit prompt, regenerate). Transparency is not a wall of model math; it is contextual reassurance about what the system tried and what it skipped.",
      "In prototypes, I stress-test with adversarial inputs and boring inputs alike. The latter often surfaces UX gaps first.",
    ],
  },
  {
    slug: "what-i-ship-in-a-builder-week",
    title: "What I ship in a builder week",
    date: "2026-01-18",
    excerpt:
      "A lightweight cadence for solo exploration: hypothesis, thin vertical slice, and a demo worth critiquing.",
    readingMinutes: 5,
    featuredImagePublicId: "",
    metaTitle: "",
    metaDescription: "",
    bodyHtml: "",
    paragraphs: [
      "A builder week is not about volume; it is about closure. I start with one hypothesis tied to a user outcome, then implement the smallest path that proves or disproves it.",
      "That usually includes a rough backend contract, a UI shell with real states, and one evaluation—either qualitative (five interviews) or quantitative (a simple rubric).",
      "The artifact at the end should be demoable. Critique needs something concrete, even if the code is disposable.",
    ],
  },
]

export function getPostBySlugFrom(list: BlogPost[], slug: string): BlogPost | undefined {
  return list.find((p) => p.slug === slug)
}

export function getProjectBySlugFrom(list: Project[], slug: string): Project | undefined {
  return list.find((p) => p.slug === slug)
}
