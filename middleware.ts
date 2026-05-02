import { createServerClient } from "@supabase/ssr"
import { type NextRequest, NextResponse } from "next/server"

import { getSupabasePublishableKey } from "@/lib/supabase/env"

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = getSupabasePublishableKey()
  const pathname = request.nextUrl.pathname

  let response = NextResponse.next({ request })

  if (!url?.trim() || !key?.trim()) {
    if (pathname.startsWith("/dashboard") && !pathname.startsWith("/dashboard/login")) {
      const login = new URL("/dashboard/login", request.url)
      login.searchParams.set("error", "config")
      return NextResponse.redirect(login)
    }
    return response
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        )
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (pathname.startsWith("/dashboard/login")) {
    if (user) {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }
    return response
  }

  if (pathname.startsWith("/dashboard")) {
    if (!user) {
      const login = new URL("/dashboard/login", request.url)
      login.searchParams.set("next", pathname)
      return NextResponse.redirect(login)
    }
  }

  return response
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
