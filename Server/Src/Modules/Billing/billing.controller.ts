import { IncomingMessage, ServerResponse } from "node:http";
import {
  AuthenticatedRequest,
  requirePermission,
  requireStaff,
} from "../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  ResourceId,
} from "../../Utilities/Http";
import { billingService } from "../../Data Objects/Dto";

export const BillingController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    auth = (request as AuthenticatedRequest).auth!;

  const service = billingService;

  try {
    switch (request.method) {
      case "GET":
        requireStaff(auth);

        const resourceId = pathnames[2],
          resource = resourceId
            ? await service.getBilling(resourceId)
            : await service.getBillings();

        HttpResponse(200, false, resource, response);
        break;
      case "POST":
        requirePermission(auth, "billing.manage");

        const postBillingDetails = await getRequestBody(request),
          newBillingRecord = await service.createBilling(
            postBillingDetails,
            auth.sub,
          );

        HttpResponse(201, false, newBillingRecord, response);
        break;
      case "PATCH":
        requirePermission(auth, "billing.manage");

        const patchBillingId = ResourceId(pathnames),
          patchBillingDetails = await getRequestBody(request),
          patchedBillingRecord = await service.editBilling(
            patchBillingId,
            patchBillingDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedBillingRecord, response);
        break;
      case "DELETE":
        requirePermission(auth, "billing.manage");

        const deleteBillingId = ResourceId(pathnames);

        await service.deleteBilling(deleteBillingId, auth.sub);

        HttpResponse(204, false, null, response);
        break;
      default:
        HttpResponse(405, true, "Invalid HTTP header method", response);
        break;
    }
  } catch (error) {
    const { statusCode, message } = ErrorFormatter(error as any);

    HttpResponse(statusCode, true, message, response);
  }
};
