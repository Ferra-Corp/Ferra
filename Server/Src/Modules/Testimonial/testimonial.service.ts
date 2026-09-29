import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import {
  destroyCloudinaryAsset,
  verifyCloudinaryAsset,
} from "../../Utilities/Cloudinary";
import {
  Testimonial,
  TestimonialFilters,
  TestimonialRepository,
  TestimonialService,
  createTestimonialDTO,
  updateTestimonialDTO,
} from "./testimonial.types";

// The "Ferra Testimonials" unsigned upload preset (external_id
// 0fb33e71-dcec-40a4-84b3-4c4eaadd26d4, per CLOUDINARY_FERRA_TESTIMONIALS_ID)
// is configured with this exact asset_folder — confirmed live via Cloudinary's
// Admin API, not assumed. profile_url must resolve to an asset actually
// uploaded through that preset, not just any asset in the account.
const TESTIMONIAL_ASSET_FOLDER = "ferra/testimonials";

const requiredCreateFields: (keyof createTestimonialDTO)[] = [
  "name",
  "quote",
  "rating",
];

const editableFields: (keyof createTestimonialDTO)[] = [
  "name",
  "company",
  "profile_url",
  "quote",
  "rating",
  "attribution",
  "display_order",
  "is_published",
];

function validateRating(rating: unknown): void {
  if (typeof rating !== "number" || rating < 1 || rating > 5)
    throw new ServiceError("rating must be a number between 1 and 5", 400);
}

export class TestimonialServ implements TestimonialService {
  constructor(private repo: TestimonialRepository) {}

  async createTestimonial(
    details: createTestimonialDTO,
    actingUserId: string,
  ): Promise<Testimonial> {
    try {
      if (!details)
        throw new ServiceError("Testimonial details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      validateRating(details.rating);

      if (details.profile_url) {
        const isValidAsset = await verifyCloudinaryAsset(
          details.profile_url,
          TESTIMONIAL_ASSET_FOLDER,
        );

        if (!isValidAsset)
          throw new ServiceError(
            "profile_url does not reference a valid testimonial Cloudinary asset",
            400,
          );
      }

      const newTestimonial = await this.repo.createTestimonial(details);

      await recordAudit({
        entity_type: "testimonial",
        entity_id: newTestimonial.id,
        action: "create",
        user_id: actingUserId,
        new_values: newTestimonial,
      });

      return newTestimonial;
    } catch (error) {
      throw error;
    }
  }

  async editTestimonial(
    testimonialId: string,
    details: updateTestimonialDTO,
    actingUserId: string,
  ): Promise<Testimonial> {
    try {
      if (!testimonialId || !details)
        throw new ServiceError(
          "Testimonial id and new details must be provided",
          400,
        );

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if ("rating" in filteredDetails) validateRating(filteredDetails.rating);

      if (filteredDetails.profile_url) {
        const isValidAsset = await verifyCloudinaryAsset(
          filteredDetails.profile_url,
          TESTIMONIAL_ASSET_FOLDER,
        );

        if (!isValidAsset)
          throw new ServiceError(
            "profile_url does not reference a valid testimonial Cloudinary asset",
            400,
          );
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getTestimonial(testimonialId);

      const currentTestimonial = await this.repo.getTestimonial(
        testimonialId,
      );

      if (!currentTestimonial)
        throw new ServiceError("Testimonial not found", 404);

      const updatedTestimonial = await this.repo.editTestimonial(
        testimonialId,
        filteredDetails as updateTestimonialDTO,
      );

      if (
        filteredDetails.profile_url &&
        currentTestimonial.profile_url &&
        filteredDetails.profile_url != currentTestimonial.profile_url
      )
        await destroyCloudinaryAsset(currentTestimonial.profile_url);

      await recordAudit({
        entity_type: "testimonial",
        entity_id: testimonialId,
        action: "update",
        user_id: actingUserId,
        old_values: currentTestimonial,
        new_values: filteredDetails,
      });

      return updatedTestimonial;
    } catch (error) {
      throw error;
    }
  }

  async getTestimonial(testimonialId: string): Promise<Testimonial> {
    try {
      if (!testimonialId)
        throw new ServiceError("Testimonial id must be provided", 400);

      const testimonial = await this.repo.getTestimonial(testimonialId);

      if (!testimonial) throw new ServiceError("Testimonial not found", 404);

      return testimonial;
    } catch (error) {
      throw error;
    }
  }

  async getTestimonials(filters?: TestimonialFilters): Promise<Testimonial[]> {
    try {
      return await this.repo.getTestimonials(filters);
    } catch (error) {
      throw error;
    }
  }

  async deleteTestimonial(
    testimonialId: string,
    actingUserId: string,
  ): Promise<void> {
    try {
      if (!testimonialId)
        throw new ServiceError("Testimonial id must be provided", 400);

      const currentTestimonial = await this.repo.getTestimonial(
        testimonialId,
      );

      if (!currentTestimonial)
        throw new ServiceError("Testimonial not found", 404);

      await this.repo.deleteTestimonial(testimonialId);

      if (currentTestimonial.profile_url)
        await destroyCloudinaryAsset(currentTestimonial.profile_url);

      await recordAudit({
        entity_type: "testimonial",
        entity_id: testimonialId,
        action: "delete",
        user_id: actingUserId,
        old_values: currentTestimonial,
      });
    } catch (error) {
      throw error;
    }
  }
}
