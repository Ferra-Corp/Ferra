import { IncomingMessage, ServerResponse } from "node:http";
import {
  authenticate,
  AuthContext,
  requirePermission,
} from "../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  ResourceId,
  ServiceError,
} from "../../Utilities/Http";
import { testimonialService } from "../../Data Objects/Dto";
import { TestimonialFilters } from "./testimonial.types";

function tryAuthenticate(request: IncomingMessage): AuthContext | null {
  try {
    return authenticate(request);
  } catch {
    return null;
  }
}

export const TestimonialController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean);

  const service = testimonialService;

  try {
    switch (request.method) {
      case "GET": {
        const auth = tryAuthenticate(request),
          isStaff = auth?.type == "staff";

        const resourceId = pathnames[2];

        if (resourceId) {
          const testimonial = await service.getTestimonial(resourceId);

          if (!isStaff && !testimonial.is_published)
            throw new ServiceError("Testimonial not found", 404);

          HttpResponse(200, false, testimonial, response);
        } else {
          const filters: TestimonialFilters = isStaff
            ? {}
            : { is_published: true };

          const testimonials = await service.getTestimonials(filters);

          HttpResponse(200, false, testimonials, response);
        }
        break;
      }
      case "POST": {
        const auth = authenticate(request);

        requirePermission(auth, "testimonial.manage");

        const postDetails = await getRequestBody(request),
          newTestimonial = await service.createTestimonial(
            postDetails,
            auth.sub,
          );

        HttpResponse(201, false, newTestimonial, response);
        break;
      }
      case "PATCH": {
        const auth = authenticate(request);

        requirePermission(auth, "testimonial.manage");

        const patchId = ResourceId(pathnames),
          patchDetails = await getRequestBody(request),
          patchedTestimonial = await service.editTestimonial(
            patchId,
            patchDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedTestimonial, response);
        break;
      }
      case "DELETE": {
        const auth = authenticate(request);

        requirePermission(auth, "testimonial.manage");

        const deleteId = ResourceId(pathnames);

        await service.deleteTestimonial(deleteId, auth.sub);

        HttpResponse(204, false, null, response);
        break;
      }
      default:
        HttpResponse(405, true, "Invalid HTTP header method", response);
        break;
    }
  } catch (error) {
    const { statusCode, message } = ErrorFormatter(error as any);

    HttpResponse(statusCode, true, message, response);
  }
};
