const IMGBB_ENDPOINT = "https://api.imgbb.com/1/upload"

type ImgbbResponse = {
  data?: {
    url?: string
    display_url?: string
  }
  error?: {
    message?: string
  }
}

/**
 * Uploads a single image to ImgBB and returns its public URL.
 * The API key is read at build time from `NEXT_PUBLIC_IMGBB_API_KEY`.
 */
export async function uploadImage(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY

  if (!apiKey) {
    throw new Error("Image uploads are not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to .env.")
  }

  const body = new FormData()
  body.append("image", file)

  const response = await fetch(`${IMGBB_ENDPOINT}?key=${apiKey}`, {
    method: "POST",
    body,
  })

  const payload = (await response.json().catch(() => null)) as ImgbbResponse | null
  const url = payload?.data?.url ?? payload?.data?.display_url

  if (!response.ok || !url) {
    throw new Error(payload?.error?.message ?? "Image upload failed. Please try again.")
  }

  return url
}

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]

export function validateImageFile(file: File) {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Please choose a JPG, PNG, WEBP or GIF image."
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return "Images must be 5 MB or smaller."
  }

  return null
}
