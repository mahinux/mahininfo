import Link from "next/link"

import { blogListingHref } from "@/lib/blog-listing"
import { Button } from "@/components/ui/button"

type Props = {
  query: string
  page: number
  totalPages: number
  total: number
}

export function BlogPagination({ query, page, totalPages, total }: Props) {
  if (total === 0) return null

  const q = query.trim()

  return (
    <nav
      className="mt-12 flex flex-col items-stretch gap-4 border-t border-border/60 pt-10 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Blog results pagination"
    >
      <p className="text-center text-sm text-muted-foreground sm:text-left">
        {totalPages > 1 ? (
          <>
            Page <span className="font-medium text-foreground">{page}</span> of{" "}
            <span className="font-medium text-foreground">{totalPages}</span>
            <span className="mx-1 text-border">·</span>
          </>
        ) : null}
        <span className="font-medium text-foreground">{total}</span>{" "}
        {total === 1 ? "post" : "posts"}
        {q ? ` matching “${q}”` : ""}
      </p>

      {totalPages <= 1 ? null : (
        <div className="flex justify-center gap-2 sm:justify-end">
          {page > 1 ? (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href={blogListingHref({ q, page: page - 1 })} rel="prev" />}
            >
              Previous
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
          )}
          {page < totalPages ? (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href={blogListingHref({ q, page: page + 1 })} rel="next" />}
            >
              Next
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled>
              Next
            </Button>
          )}
        </div>
      )}
    </nav>
  )
}
