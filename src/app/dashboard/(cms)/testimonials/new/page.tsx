import { TestimonialForm } from "@/components/dashboard/testimonial-form"
import { getCloudinaryCloudName } from "@/lib/cloudinary"

export default function NewTestimonialPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">New testimonial</h1>
        <p className="mt-2 text-muted-foreground">Add a quote and who said it.</p>
      </div>
      <TestimonialForm initial={null} cloudinaryCloudName={getCloudinaryCloudName()} />
    </div>
  )
}
