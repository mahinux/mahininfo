import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Props = {
  initialQuery: string
}

export function BlogSearchBar({ initialQuery }: Props) {
  const hasQuery = initialQuery.trim().length > 0

  return (
    <form method="get" action="/blog" className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="min-w-0 flex-1 space-y-2">
        <Label htmlFor="blog-search-q" className="text-sm font-medium">
          Search posts
        </Label>
        <Input
          key={initialQuery}
          id="blog-search-q"
          name="q"
          type="search"
          defaultValue={initialQuery}
          placeholder="Title, excerpt, slug, or body text…"
          autoComplete="off"
          className="max-w-xl"
        />
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button type="submit">Search</Button>
        {hasQuery ? (
          <Button variant="outline" nativeButton={false} render={<Link href="/blog" />}>
            Clear
          </Button>
        ) : null}
      </div>
    </form>
  )
}
