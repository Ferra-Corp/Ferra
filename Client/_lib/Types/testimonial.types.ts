export type Testimonial = {
  id: string
  name: string
  company: string | null
  profile_url: string | null
  quote: string
  rating: number
  attribution: string | null
  display_order: number | null
  is_published: boolean
  created_at: string
  updated_at: string | null
}

export type createTestimonialDTO = Pick<Testimonial, "name" | "quote" | "rating"> &
  Partial<
    Pick<
      Testimonial,
      "company" | "profile_url" | "attribution" | "display_order" | "is_published"
    >
  >

export type updateTestimonialDTO = Partial<createTestimonialDTO>

export type TestimonialFilters = {
  is_published?: boolean
}
