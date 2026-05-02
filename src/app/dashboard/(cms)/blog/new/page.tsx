import { BlogForm } from "@/components/dashboard/blog-form"
import { getCloudinaryCloudName } from "@/lib/cloudinary"

export default async function NewBlogPostPage() {
  const cloudinaryCloudName = getCloudinaryCloudName()

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">New blog post</h1>
        <p className="mt-2 text-muted-foreground">Separate paragraphs with a blank line in the body field.</p>
      </div>
      <BlogForm cloudinaryCloudName={cloudinaryCloudName} />
    </div>
  )
}
