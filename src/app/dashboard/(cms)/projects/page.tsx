import Image from "next/image"
import Link from "next/link"

import { deleteProjectAction } from "@/app/dashboard/actions"
import { DeleteRowButton } from "@/components/dashboard/delete-row-button"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cloudinaryFeaturedImageUrl } from "@/lib/cloudinary"
import { fetchProjectRows } from "@/lib/portfolio/queries-admin"

export default async function DashboardProjectsPage() {
  const rows = await fetchProjectRows()

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="mt-2 text-muted-foreground">Shown on the homepage and /projects.</p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/projects/new" />}>
          New project
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[color:var(--border-subtle)] bg-[var(--surface)]/95 shadow-sm dark:bg-card/80">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[72px]">Cover</TableHead>
              <TableHead>Title</TableHead>
              <TableHead className="hidden sm:table-cell">Slug</TableHead>
              <TableHead className="hidden md:table-cell">Year</TableHead>
              <TableHead className="w-[200px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const thumb = cloudinaryFeaturedImageUrl(row.featuredImagePublicId, "card")
              return (
              <TableRow key={row.id}>
                <TableCell className="py-2">
                  <div className="relative size-14 overflow-hidden rounded-md border border-border/80 bg-muted">
                    {thumb ? (
                      <Image
                        src={thumb}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-muted-foreground">
                        —
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-medium">{row.title}</TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{row.slug}</TableCell>
                <TableCell className="hidden md:table-cell">{row.year}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" nativeButton={false} render={<Link href={`/dashboard/projects/${row.id}`} />}>
                      Edit
                    </Button>
                    <DeleteRowButton id={row.id} label={row.title} action={deleteProjectAction} />
                  </div>
                </TableCell>
              </TableRow>
            )})}
          </TableBody>
        </Table>
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            No projects yet. Run <code className="rounded bg-muted px-1">supabase/schema.sql</code> or create one.
          </p>
        ) : null}
      </div>
    </div>
  )
}
