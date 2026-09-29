// Unsigned direct-to-Cloudinary upload — the file never touches our backend,
// only the resulting URL does. Preset is unsigned by design, so these two
// values are safe to ship to the browser (see .env.local for why).
const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
const TEAM_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_TEAM_UPLOAD_PRESET
const TESTIMONIAL_UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_TESTIMONIAL_UPLOAD_PRESET

async function uploadToCloudinary(file: File, uploadPreset: string): Promise<string> {
  if (!CLOUD_NAME) throw new Error("Cloudinary upload is not configured.")

  const form = new FormData()
  form.append("file", file)
  form.append("upload_preset", uploadPreset)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: form }
  )
  const body = await response.json().catch(() => null)

  if (!response.ok || !body?.secure_url)
    throw new Error(body?.error?.message ?? "Photo upload failed.")

  return body.secure_url as string
}

export async function uploadTeamPhoto(file: File): Promise<string> {
  if (!TEAM_UPLOAD_PRESET) throw new Error("Cloudinary upload is not configured.")

  return uploadToCloudinary(file, TEAM_UPLOAD_PRESET)
}

export async function uploadTestimonialPhoto(file: File): Promise<string> {
  if (!TESTIMONIAL_UPLOAD_PRESET)
    throw new Error("Cloudinary upload is not configured.")

  return uploadToCloudinary(file, TESTIMONIAL_UPLOAD_PRESET)
}
