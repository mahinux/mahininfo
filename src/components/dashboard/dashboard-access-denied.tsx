import { signOutAction } from "@/app/dashboard/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type Props = {
  userId: string
  email: string
}

export function DashboardAccessDenied({ userId, email }: Props) {
  const sql =
    `insert into public.site_admins (user_id)\n` +
    `values ('${userId}')\n` +
    `on conflict (user_id) do nothing;`

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-6">
      <Card className="max-w-xl border-border/80">
        <CardHeader>
          <CardTitle className="font-heading">Editor access required</CardTitle>
          <CardDescription>
            You are signed in, but Supabase has no matching row in{" "}
            <code className="rounded bg-muted px-1 text-xs">site_admins</code> for this account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="rounded-lg border border-border/80 bg-muted/40 px-3 py-2 text-muted-foreground">
            <p className="text-xs font-medium uppercase tracking-wide text-foreground">Your session</p>
            <p className="mt-1 font-mono text-xs break-all">{userId}</p>
            {email ? (
              <p className="mt-1 text-xs">
                Email: <span className="text-foreground">{email}</span>
              </p>
            ) : null}
            <p className="mt-2 text-xs">
              This UUID must match{" "}
              <strong className="text-foreground">Authentication → Users → User UID</strong> in Supabase.
              If it does not, you are logged into a different account than you think.
            </p>
          </div>

          <div>
            <p className="text-muted-foreground">
              In Supabase → <strong className="text-foreground">SQL Editor</strong>, run the full file{" "}
              <code className="rounded bg-muted px-1 text-xs">supabase/fix-dashboard-admin-check.sql</code>{" "}
              (insert + RPC). Or paste:
            </p>
            <pre className="mt-2 max-h-48 overflow-auto rounded-lg border bg-background p-3 font-mono text-xs leading-relaxed select-all">
              {sql}
            </pre>
            <p className="mt-2 text-xs text-muted-foreground">
              If this fails with a foreign-key error, create the user in Authentication first or fix the
              UUID. After running, refresh this page.
            </p>
          </div>

          <form action={signOutAction}>
            <Button type="submit" variant="outline" size="sm">
              Sign out
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
