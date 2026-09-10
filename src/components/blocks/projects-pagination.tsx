import Link from "next/link"

import { projectsListingHref } from "@/lib/projects-listing"
import { Button } from "@/components/ui/button"

type Props = {
  page: number
  totalPages: number
  total: number
}

export function ProjectsPagination({ page, totalPages, total }: Props) {
  if (total === 0 || totalPages <= 1) return null

  return (
    <nav
      className="mt-12 flex flex-col items-stretch gap-4 border-t border-border/60 pt-10 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Projects pagination"
    >
      <p className="text-center text-sm text-muted-foreground sm:text-left">
        Page <span className="font-medium text-foreground">{page}</span> of{" "}
        <span className="font-medium text-foreground">{totalPages}</span>
      </p>
      <div className="flex justify-center gap-2 sm:justify-end">
        {page > 1 ? (
          <Button variant="outline" size="sm" nativeButton={false} render={<Link href={projectsListingHref(page - 1)} rel="prev" />}>
            Previous
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
        )}
        {page < totalPages ? (
          <Button variant="outline" size="sm" nativeButton={false} render={<Link href={projectsListingHref(page + 1)} rel="next" />}>
            Next
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Next
          </Button>
        )}
      </div>
    </nav>
  )
}
