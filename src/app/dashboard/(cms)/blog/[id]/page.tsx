import { notFound } from "next/navigation"

import { BlogForm } from "@/components/dashboard/blog-form"
import { getCloudinaryCloudName } from "@/lib/cloudinary"
import { fetchBlogById } from "@/lib/portfolio/queries-admin"

type Props = { params: Promise<{ id: string }> }

export default async function EditBlogPostPage({ params }: Props) {
  const { id } = await params
  const row = await fetchBlogById(id)
  if (!row) notFound()

  const cloudinaryCloudName = getCloudinaryCloudName()

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Edit post</h1>
        <p className="mt-2 text-muted-foreground">{row.title}</p>
      </div>
      <BlogForm initial={row} cloudinaryCloudName={cloudinaryCloudName} />
    </div>
  )
}
