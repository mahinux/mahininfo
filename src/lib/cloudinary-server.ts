import { v2 as cloudinary } from "cloudinary"

let configured = false

/** Parses `cloudinary://API_KEY:API_SECRET@CLOUD_NAME` from the Cloudinary dashboard. */
function parseCloudinaryUrl(raw: string): {
  cloud_name: string
  api_key: string
  api_secret: string
} | null {
  const trimmed = raw.trim()
  if (!trimmed.startsWith("cloudinary://")) return null

  const withoutProto = trimmed.slice("cloudinary://".length)
  const atIdx = withoutProto.lastIndexOf("@")
  if (atIdx === -1) return null

  const cloud_name = withoutProto.slice(atIdx + 1).split("/")[0]?.trim() ?? ""
  const keySecret = withoutProto.slice(0, atIdx)
  const colonIdx = keySecret.indexOf(":")

  if (colonIdx === -1 || !cloud_name) return null

  const api_key = keySecret.slice(0, colonIdx).trim()
  const api_secret = keySecret.slice(colonIdx + 1).trim()

  if (!api_key || !api_secret) return null

  return { api_key, api_secret, cloud_name }
}

function resolveCloudinaryCredentials(): {
  cloud_name: string
  api_key: string
  api_secret: string
} {
  const fromUrl = process.env.CLOUDINARY_URL?.trim()
    ? parseCloudinaryUrl(process.env.CLOUDINARY_URL!)
    : null

  const cloud_name =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    fromUrl?.cloud_name ||
    ""

  const api_key =
    process.env.CLOUDINARY_API_KEY?.trim() || fromUrl?.api_key || ""

  const api_secret =
    process.env.CLOUDINARY_API_SECRET?.trim() || fromUrl?.api_secret || ""

  return { cloud_name, api_key, api_secret }
}

function ensureCloudinaryConfig(): void {
  if (configured) return

  const { cloud_name, api_key, api_secret } = resolveCloudinaryCredentials()

  if (!cloud_name || !api_key || !api_secret) {
    const missing: string[] = []
    if (!cloud_name) {
      missing.push(
        "cloud name (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_CLOUD_NAME, or CLOUDINARY_URL)"
      )
    }
    if (!api_key) missing.push("CLOUDINARY_API_KEY (or CLOUDINARY_URL)")
    if (!api_secret) missing.push("CLOUDINARY_API_SECRET (or CLOUDINARY_URL)")

    throw new Error(
      `Missing Cloudinary upload credentials: ${missing.join("; ")}. ` +
        `Add them to .env.local (see .env.example). Use CLOUDINARY_URL alone if you prefer. ` +
        `Restart npm run dev after saving.`
    )
  }

  cloudinary.config({ cloud_name, api_key, api_secret })
  configured = true
}

/**
 * Upload raw image bytes to Cloudinary (server-only).
 */
export async function uploadImageBuffer(
  buffer: Buffer,
  options: { folder?: string } = {}
): Promise<{ public_id: string; secure_url: string }> {
  ensureCloudinaryConfig()

  const folder =
    options.folder ?? process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() ?? "portfolio"

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        unique_filename: true,
        use_filename: false,
      },
      (err, result) => {
        if (err) {
          reject(err)
          return
        }
        if (!result?.public_id) {
          reject(new Error("Cloudinary returned no public_id"))
          return
        }
        const secure_url = result.secure_url?.trim()
        if (!secure_url) {
          reject(new Error("Cloudinary returned no secure_url"))
          return
        }
        resolve({ public_id: result.public_id, secure_url })
      }
    )
    stream.end(buffer)
  })
}
