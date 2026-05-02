import { redirect } from "next/navigation"

import { DashboardAccessDenied } from "@/components/dashboard/dashboard-access-denied"
import { CmsShell } from "@/components/dashboard/cms-shell"
import { getDashboardUser, isDashboardAdmin } from "@/lib/auth/dashboard"

export default async function CMSLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await getDashboardUser()
  if (!user) {
    redirect("/dashboard/login")
  }

  const ok = await isDashboardAdmin()
  if (!ok) {
    return <DashboardAccessDenied userId={user.id} email={user.email ?? ""} />
  }

  return <CmsShell>{children}</CmsShell>
}
