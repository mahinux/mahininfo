import { notFound } from "next/navigation"

import { TestimonialForm } from "@/components/dashboard/testimonial-form"
import { getCloudinaryCloudName } from "@/lib/cloudinary"
import { fetchTestimonialById } from "@/lib/portfolio/queries-admin"

type Props = {
  params: Promise<{ id: string }>
}

export default async function EditTestimonialPage({ params }: Props) {
  const { id } = await params
  const row = await fetchTestimonialById(id)
  if (!row) notFound()

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Edit testimonial</h1>
        <p className="mt-2 text-muted-foreground">Update the quote or attribution.</p>
      </div>
      <TestimonialForm initial={row} cloudinaryCloudName={getCloudinaryCloudName()} />
    </div>
  )
}
