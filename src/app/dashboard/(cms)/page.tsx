import Link from "next/link"

import { fetchBlogRows, fetchProjectRows } from "@/lib/portfolio/queries-admin"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default async function DashboardHomePage() {
  const [projects, posts] = await Promise.all([fetchProjectRows(), fetchBlogRows()])

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="mt-2 text-muted-foreground">
          Manage site copy, navigation, projects, and blog posts. Changes sync to Supabase and appear on
          the public site after save.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border border-[color:var(--border-subtle)] bg-[var(--surface-raised)]/80 shadow-sm dark:bg-[var(--surface-raised)]/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Projects</CardTitle>
            <CardDescription>{projects.length} published</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              nativeButton={false}
              render={<Link href="/dashboard/projects" />}
              size="sm"
              className="shadow-sm transition-[box-shadow,transform] duration-200 hover:shadow-[0_0_18px_var(--accent-glow)] active:translate-y-px"
            >
              Manage projects
            </Button>
          </CardContent>
        </Card>
        <Card className="border border-[color:var(--border-subtle)] bg-[var(--surface-raised)]/80 shadow-sm dark:bg-[var(--surface-raised)]/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Blog</CardTitle>
            <CardDescription>{posts.length} posts</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              nativeButton={false}
              render={<Link href="/dashboard/blog" />}
              size="sm"
              className="shadow-sm transition-[box-shadow,transform] duration-200 hover:shadow-[0_0_18px_var(--accent-glow)] active:translate-y-px"
            >
              Manage blog
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border border-primary/25 bg-primary/5 shadow-sm ring-1 ring-primary/10">
        <CardHeader>
          <CardTitle className="text-lg">Site & navigation</CardTitle>
          <CardDescription>Name, tagline, footer links, header menu JSON.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            nativeButton={false}
            render={<Link href="/dashboard/site" />}
            className="shadow-sm transition-[box-shadow,transform] duration-200 hover:shadow-[0_0_20px_var(--accent-glow)] active:translate-y-px"
          >
            Edit site settings
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
