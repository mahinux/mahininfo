import { notFound } from "next/navigation"

import { ClientLogoForm } from "@/components/dashboard/client-logo-form"
import { getCloudinaryCloudName } from "@/lib/cloudinary"
import { fetchClientLogoById } from "@/lib/portfolio/queries-admin"

type Props = {
  params: Promise<{ id: string }>
}

export default async function EditClientLogoPage({ params }: Props) {
  const { id } = await params
  const row = await fetchClientLogoById(id)
  if (!row) notFound()

  const cloudinaryCloudName = getCloudinaryCloudName()

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Edit company</h1>
        <p className="mt-2 text-muted-foreground">Update the name, link, sort order, or logo image.</p>
      </div>
      <ClientLogoForm initial={row} cloudinaryCloudName={cloudinaryCloudName} />
    </div>
  )
}
