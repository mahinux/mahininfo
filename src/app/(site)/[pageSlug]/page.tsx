import { notFound } from "next/navigation"
import HomePage, { generateMetadata as homeMetadata } from "@/app/(site)/page"
import AboutPage, { generateMetadata as aboutMetadata } from "@/app/(site)/about/page"
import { getSiteAndNav } from "@/lib/portfolio/queries"

type Props = { params: Promise<{ pageSlug: string }> }
async function resolvePage(params: Props["params"]) {
  const [{ pageSlug }, { site }] = await Promise.all([params, getSiteAndNav()])
  const path = `/${pageSlug}`
  if (site.homePage.seoPages["/"]?.slug === path) return "home"
  if (site.homePage.seoPages["/about"]?.slug === path) return "about"
  notFound()
}
export async function generateMetadata({ params }: Props) {
  return (await resolvePage(params)) === "home" ? homeMetadata() : aboutMetadata()
}
export default async function CustomPage({ params }: Props) {
  return (await resolvePage(params)) === "home" ? <HomePage /> : <AboutPage />
}
