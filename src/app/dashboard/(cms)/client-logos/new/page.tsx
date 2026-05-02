import { ClientLogoForm } from "@/components/dashboard/client-logo-form"
import { getCloudinaryCloudName } from "@/lib/cloudinary"

export default async function NewClientLogoPage() {
  const cloudinaryCloudName = getCloudinaryCloudName()

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Add company</h1>
        <p className="mt-2 text-muted-foreground">
          After saving, use Edit to upload a logo file to Cloudinary.
        </p>
      </div>
      <ClientLogoForm initial={null} cloudinaryCloudName={cloudinaryCloudName} />
    </div>
  )
}
