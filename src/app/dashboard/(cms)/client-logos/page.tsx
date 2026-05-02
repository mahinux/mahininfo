import Image from "next/image"
import Link from "next/link"

import { deleteClientLogoAction } from "@/app/dashboard/actions"
import { ClientLogosSectionForm } from "@/components/dashboard/client-logos-section-form"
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
import { cloudinaryLogoUrl } from "@/lib/cloudinary"
import { getSiteAndNav } from "@/lib/portfolio/queries"
import { fetchClientLogoRows } from "@/lib/portfolio/queries-admin"

export default async function DashboardClientLogosPage() {
  const [{ site }, rows] = await Promise.all([getSiteAndNav(), fetchClientLogoRows()])
  const hp = site.homePage

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">Client logos</h1>
          <p className="mt-2 text-muted-foreground">
            Logos appear in a scrolling strip on the home page. Hovering the strip pauses the animation.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/client-logos/new" />}>
          Add company
        </Button>
      </div>

      <ClientLogosSectionForm title={hp.clientLogosTitle} description={hp.clientLogosDescription} />

      <div className="overflow-hidden rounded-xl border border-[color:var(--border-subtle)] bg-[var(--surface)]/95 shadow-sm dark:bg-card/80">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[88px]">Logo</TableHead>
              <TableHead>Company</TableHead>
              <TableHead className="hidden sm:table-cell">Website</TableHead>
              <TableHead className="hidden md:table-cell w-[100px]">Order</TableHead>
              <TableHead className="w-[200px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const thumb = cloudinaryLogoUrl(row.logoPublicId, 24)
              return (
                <TableRow key={row.id}>
                  <TableCell className="py-2">
                    <div className="relative flex h-12 w-20 items-center justify-center overflow-hidden rounded-md border border-border/80 bg-muted/40 p-1">
                      {thumb ? (
                        <Image
                          src={thumb}
                          alt=""
                          width={80}
                          height={40}
                          className="max-h-10 w-auto max-w-[4.5rem] object-contain"
                          unoptimized
                        />
                      ) : (
                        <span className="text-[10px] text-muted-foreground">—</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{row.companyName}</TableCell>
                  <TableCell className="hidden max-w-[200px] truncate text-muted-foreground sm:table-cell">
                    {row.websiteUrl || "—"}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{row.sortOrder}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        render={<Link href={`/dashboard/client-logos/${row.id}`} />}
                      >
                        Edit
                      </Button>
                      <DeleteRowButton
                        id={row.id}
                        label={row.companyName}
                        action={deleteClientLogoAction}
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
            No companies yet. Run <code className="rounded bg-muted px-1">supabase/patch-client-logos.sql</code>{" "}
            in Supabase, then add your first logo.
          </p>
        ) : null}
      </div>
    </div>
  )
}
