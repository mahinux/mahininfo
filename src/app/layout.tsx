import type { Metadata } from "next"
import type { CSSProperties } from "react"
import { Geist, Geist_Mono } from "next/font/google"

import { Toaster } from "@/components/ui/sonner"
import { fallbackSite } from "@/content/portfolio"
import { googleFontsStylesheetHref, sanitizeGoogleFontFamily } from "@/lib/google-fonts"
import { getSiteAndNav } from "@/lib/portfolio/queries"

import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: `${fallbackSite.name} — ${fallbackSite.tagline}`,
    template: `%s — ${fallbackSite.name}`,
  },
  description: fallbackSite.description,
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { site } = await getSiteAndNav()
  const googleFont = sanitizeGoogleFontFamily(site.googleFontFamily)
  const googleFontHref = googleFontsStylesheetHref(googleFont)

  const googleFontVar: CSSProperties | undefined = googleFont
    ? {
        ["--font-geist-sans" as string]: `"${googleFont}", ui-sans-serif, system-ui, sans-serif`,
      }
    : undefined

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
      style={googleFontVar}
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
      </body>
    </html>
  )
}
