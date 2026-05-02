import { ProjectForm } from "@/components/dashboard/project-form"
import { getCloudinaryCloudName } from "@/lib/cloudinary"

export default async function NewProjectPage() {
  const cloudinaryCloudName = getCloudinaryCloudName()

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">New project</h1>
        <p className="mt-2 text-muted-foreground">Creates a row in the Supabase projects table.</p>
      </div>
      <ProjectForm cloudinaryCloudName={cloudinaryCloudName} />
    </div>
  )
}
