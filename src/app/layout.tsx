import type { Metadata } from "next"
import type { CSSProperties } from "react"
import { Geist, Geist_Mono } from "next/font/google"
import Script from "next/script"

import { Toaster } from "@/components/ui/sonner"
import { cloudinaryFaviconUrl } from "@/lib/cloudinary"
import { googleFontsStylesheetHref, sanitizeGoogleFontFamily } from "@/lib/google-fonts"
import { parseHeadScripts } from "@/lib/head-scripts"
import { getSiteAndNav } from "@/lib/portfolio/queries"
import { contrastingForeground } from "@/lib/theme-color"

import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteAndNav()
  const faviconUrl = cloudinaryFaviconUrl(site.faviconPublicId, 64)
  return {
    title: {
      default: `${site.name} — ${site.tagline}`,
      template: `%s — ${site.name}`,
    },
    description: site.description,
    ...(faviconUrl ? { icons: { icon: faviconUrl } } : {}),
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { site } = await getSiteAndNav()
  const googleFont = sanitizeGoogleFontFamily(site.googleFontFamily)
  const googleFontHref = googleFontsStylesheetHref(googleFont)
  const headScripts = parseHeadScripts(site.homePage.headScripts)

  const themeVars: Record<string, string> = {}
  if (googleFont) {
    themeVars["--font-geist-sans"] = `"${googleFont}", ui-sans-serif, system-ui, sans-serif`
  }
  if (site.themeColor) {
    themeVars["--primary"] = site.themeColor
    themeVars["--primary-foreground"] = contrastingForeground(site.themeColor)
  }
  const themeStyle: CSSProperties | undefined = Object.keys(themeVars).length ? themeVars : undefined

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
      style={themeStyle}
    >
      <head>
        {googleFontHref ? (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link href={googleFontHref} rel="stylesheet" />
          </>
        ) : null}
      </head>
      <body className="relative flex min-h-full flex-col font-sans">
        {children}
        <Toaster position="top-center" richColors />
        {headScripts.map((script, i) =>
          script.type === "src" ? (
            <Script key={i} src={script.src} async={script.async} defer={script.defer} strategy="afterInteractive" />
          ) : (
            <Script key={i} id={`head-script-${i}`} strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: script.code }} />
          ),
        )}
      </body>
    </html>
  )
}
