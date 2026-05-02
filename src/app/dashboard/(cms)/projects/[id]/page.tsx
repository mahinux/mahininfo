import { notFound } from "next/navigation"

import { ProjectForm } from "@/components/dashboard/project-form"
import { getCloudinaryCloudName } from "@/lib/cloudinary"
import { fetchProjectById } from "@/lib/portfolio/queries-admin"

type Props = { params: Promise<{ id: string }> }

export default async function EditProjectPage({ params }: Props) {
  const { id } = await params
  const row = await fetchProjectById(id)
  if (!row) notFound()

  const cloudinaryCloudName = getCloudinaryCloudName()

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Edit project</h1>
        <p className="mt-2 text-muted-foreground">{row.title}</p>
      </div>
      <ProjectForm initial={row} cloudinaryCloudName={cloudinaryCloudName} />
    </div>
  )
}
