export type Testimonial = {
  id: string;
  name: string;
  company: string | null;
  profile_url: string | null;
  quote: string;
  rating: number;
  attribution: string | null;
  display_order: number | null;
  is_published: boolean;
  created_at: string;
  updated_at: string | null;
};

export type createTestimonialDTO = Pick<
  Testimonial,
  "name" | "quote" | "rating"
> &
  Partial<
    Pick<
      Testimonial,
      "company" | "profile_url" | "attribution" | "display_order" | "is_published"
    >
  >;
export type updateTestimonialDTO = Partial<createTestimonialDTO>;

export type TestimonialFilters = {
  is_published?: boolean;
};

export interface TestimonialRepository {
  createTestimonial: (details: createTestimonialDTO) => Promise<Testimonial>;
  editTestimonial: (
    testimonialId: string,
    details: updateTestimonialDTO,
  ) => Promise<Testimonial>;
  getTestimonial: (testimonialId: string) => Promise<Testimonial | null>;
  getTestimonials: (filters?: TestimonialFilters) => Promise<Testimonial[]>;
  deleteTestimonial: (testimonialId: string) => Promise<void>;
}

export interface TestimonialService {
  createTestimonial: (
    details: createTestimonialDTO,
    actingUserId: string,
  ) => Promise<Testimonial>;
  editTestimonial: (
    testimonialId: string,
    details: updateTestimonialDTO,
    actingUserId: string,
  ) => Promise<Testimonial>;
  getTestimonial: (testimonialId: string) => Promise<Testimonial>;
  getTestimonials: (filters?: TestimonialFilters) => Promise<Testimonial[]>;
  deleteTestimonial: (
    testimonialId: string,
    actingUserId: string,
  ) => Promise<void>;
}
