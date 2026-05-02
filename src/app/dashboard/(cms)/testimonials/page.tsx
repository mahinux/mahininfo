import Link from "next/link"

import { deleteTestimonialAction } from "@/app/dashboard/actions"
import { DeleteRowButton } from "@/components/dashboard/delete-row-button"
import { TestimonialsSectionForm } from "@/components/dashboard/testimonials-section-form"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getSiteAndNav } from "@/lib/portfolio/queries"
import { fetchTestimonialRows } from "@/lib/portfolio/queries-admin"

export default async function DashboardTestimonialsPage() {
  const [{ site }, rows] = await Promise.all([getSiteAndNav(), fetchTestimonialRows()])
  const hp = site.homePage

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">Testimonials</h1>
          <p className="mt-2 text-muted-foreground">
            Shown on the home page above the meeting booking block. Cards share the same height; long quotes
            use Read more.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/testimonials/new" />}>
          New testimonial
        </Button>
      </div>

      <TestimonialsSectionForm title={hp.testimonialsTitle} description={hp.testimonialsDescription} />

      <div className="overflow-hidden rounded-xl border border-[color:var(--border-subtle)] bg-[var(--surface)]/95 shadow-sm dark:bg-card/80">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quote</TableHead>
              <TableHead className="hidden w-[160px] sm:table-cell">Author</TableHead>
              <TableHead className="hidden md:table-cell w-[80px]">Order</TableHead>
              <TableHead className="w-[200px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const preview = row.quote.trim().slice(0, 72) + (row.quote.length > 72 ? "…" : "")
              return (
                <TableRow key={row.id}>
                  <TableCell className="max-w-[min(420px,55vw)] text-sm text-muted-foreground">
                    {preview || "—"}
                  </TableCell>
                  <TableCell className="hidden font-medium sm:table-cell">{row.authorName}</TableCell>
                  <TableCell className="hidden md:table-cell">{row.sortOrder}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        render={<Link href={`/dashboard/testimonials/${row.id}`} />}
                      >
                        Edit
                      </Button>
                      <DeleteRowButton
                        id={row.id}
                        label={row.authorName || "Testimonial"}
                        action={deleteTestimonialAction}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            No testimonials yet. Run <code className="rounded bg-muted px-1">supabase/patch-testimonials.sql</code> and{" "}
            <code className="rounded bg-muted px-1">supabase/patch-testimonials-author-avatar.sql</code> in Supabase,
            then add your first quote.
          </p>
        ) : null}
      </div>
    </div>
  )
}
