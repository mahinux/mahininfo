"use client"

import { toast } from "sonner"

import { updateTestimonialsSectionCopyAction } from "@/app/dashboard/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Props = {
  title: string
  description: string
}

export function TestimonialsSectionForm({ title, description }: Props) {
  async function action(formData: FormData) {
    const result = await updateTestimonialsSectionCopyAction(formData)
    if (result.error) {
      toast.error(result.error)
      return
    }
    toast.success("Section heading saved")
  }

  return (
    <form action={action} className="space-y-4 rounded-xl border border-border/80 bg-muted/15 p-4 sm:p-5">
      <div>
        <h2 className="font-heading text-lg font-semibold">Homepage block</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Title and optional intro shown above the testimonial cards (above the booking section).
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="testimonials_section_title">Section title</Label>
        <Input
          id="testimonials_section_title"
          name="testimonials_section_title"
          defaultValue={title}
          placeholder="What clients say"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="testimonials_section_description">Subtitle (optional)</Label>
        <Textarea
          id="testimonials_section_description"
          name="testimonials_section_description"
          rows={2}
          defaultValue={description}
          placeholder="Short line under the title."
        />
      </div>
      <Button type="submit">Save heading</Button>
    </form>
  )
}
