import { IncomingMessage, ServerResponse } from "node:http";
import {
  AuthenticatedRequest,
  requirePermission,
} from "../../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  ResourceId,
  ServiceError,
} from "../../../Utilities/Http";
import { invoiceService } from "../../../Data Objects/Dto";
import { InvoiceFilters } from "./invoice.types";

export const InvoiceController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    auth = (request as AuthenticatedRequest).auth!;

  const service = invoiceService;

  try {
    switch (request.method) {
      case "GET": {
        const resourceId = pathnames[2];

        if (resourceId) {
          const invoice = await service.getInvoice(resourceId);

          if (auth.type == "client" && invoice.client_id != auth.sub)
            throw new ServiceError("Invoice not found", 404);

          HttpResponse(200, false, invoice, response);
        } else {
          const filters: InvoiceFilters = {
            client_id: requestUrl.searchParams.get("client_id") ?? undefined,
            project_id: requestUrl.searchParams.get("project_id") ?? undefined,
            status:
              (requestUrl.searchParams.get(
                "status",
              ) as InvoiceFilters["status"]) ?? undefined,
          };

          if (auth.type == "client") filters.client_id = auth.sub;

          const invoices = await service.getInvoices(filters);

          HttpResponse(200, false, invoices, response);
        }
        break;
      }
      case "POST":
        requirePermission(auth, "invoice.manage");

        const postDetails = await getRequestBody(request),
          newInvoice = await service.createInvoice(postDetails, auth.sub);

        HttpResponse(201, false, newInvoice, response);
        break;
      case "PATCH":
        requirePermission(auth, "invoice.manage");

        const patchId = ResourceId(pathnames),
          patchDetails = await getRequestBody(request),
          patchedInvoice = await service.editInvoice(
            patchId,
            patchDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedInvoice, response);
        break;
      case "DELETE":
        requirePermission(auth, "invoice.manage");

        const deleteId = ResourceId(pathnames);

        await service.deleteInvoice(deleteId, auth.sub);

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
