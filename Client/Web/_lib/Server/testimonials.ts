import { backendFetch } from "./backend"
import type { Testimonial } from "@/_lib/Types/testimonial.types"

export async function getPublishedTestimonials(): Promise<Testimonial[]> {
  const result = await backendFetch<Testimonial[]>("/testimonial", {
    method: "GET",
  })

  return result.ok ? result.data : []
}

export function testimonialByline(t: Testimonial): string {
  return [t.attribution, t.company].filter(Boolean).join(", ")
}
