import { IncomingMessage, ServerResponse } from "node:http";
import { authenticate, requirePermission } from "../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
} from "../../Utilities/Http";
import { contactSubmissionService } from "../../Data Objects/Dto";
import { rateLimit } from "../../Utilities/RateLimit";
import { getClientIp } from "../../Utilities/RequestIp";

export const ContactSubmissionController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    submissionId = pathnames[2];

  const service = contactSubmissionService;

  try {
    switch (request.method) {
      case "POST": {
        rateLimit(`contact-submit:${getClientIp(request)}`, {
          windowMs: 900_000,
          max: 5,
        });

        const postDetails = await getRequestBody(request),
          newSubmission = await service.createSubmission(postDetails);

        HttpResponse(201, false, newSubmission, response);
        break;
      }
      case "GET": {
        const auth = authenticate(request);

        requirePermission(auth, "contact.view");

        if (submissionId) {
          const submission = await service.getSubmission(submissionId);

          HttpResponse(200, false, submission, response);
        } else {
          const submissions = await service.getSubmissions();

          HttpResponse(200, false, submissions, response);
        }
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
