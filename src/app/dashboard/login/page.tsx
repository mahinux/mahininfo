import Link from "next/link"
import { Suspense } from "react"

import { LoginForm } from "@/components/dashboard/login-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

function LoginAlerts({ error }: { error?: string }) {
  if (error === "config") {
    return (
      <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        Add <code className="rounded bg-background/60 px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
        <code className="rounded bg-background/60 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (or{" "}
        <code className="rounded bg-background/60 px-1">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>) to{" "}
        <code className="rounded bg-background/60 px-1">.env.local</code>, then restart the dev server.
      </div>
    )
  }
  return null
}

export default async function DashboardLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md border border-[color:var(--border-subtle)] bg-[var(--surface-raised)]/90 shadow-md backdrop-blur-sm dark:bg-card/80">
        <CardHeader>
          <CardTitle className="font-heading text-xl">Dashboard</CardTitle>
          <CardDescription>
            Sign in with the Supabase user you added to{" "}
            <code className="rounded bg-muted px-1 text-xs">site_admins</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <LoginAlerts error={error} />
          <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
            <LoginForm />
          </Suspense>
          <p className="text-center text-xs text-muted-foreground">
            <Link href="/" className="underline-offset-4 hover:underline">
              ← Back to site
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
