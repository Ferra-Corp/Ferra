import { IncomingMessage, ServerResponse } from "node:http";
import {
  AuthenticatedRequest,
  requirePermission,
} from "../../../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  ResourceId,
  ServiceError,
} from "../../../../Utilities/Http";
import {
  maintenanceDocumentService,
  maintenanceService,
} from "../../../../Data Objects/Dto";
import { MaintenanceDocumentFilters } from "./document.types";

async function assertClientOwnsMaintenance(
  maintenanceId: string,
  clientId: string,
): Promise<void> {
  const maintenance = await maintenanceService
    .getMaintenance(maintenanceId)
    .catch(() => null);

  if (!maintenance || maintenance.client_id != clientId)
    throw new ServiceError("Maintenance period not found", 404);
}

export const MaintenanceDocumentController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    auth = (request as AuthenticatedRequest).auth!;

  const service = maintenanceDocumentService;

  try {
    switch (request.method) {
      case "GET": {
        const resourceId = pathnames[2];

        if (resourceId) {
          const document = await service.getDocument(resourceId);

          if (auth.type == "client")
            await assertClientOwnsMaintenance(
              document.maintenance_id,
              auth.sub,
            );

          HttpResponse(200, false, document, response);
        } else {
          const maintenanceId =
            requestUrl.searchParams.get("maintenance_id") ?? undefined;

          if (auth.type == "client") {
            if (!maintenanceId)
              throw new ServiceError("maintenance_id is required", 400);

            await assertClientOwnsMaintenance(maintenanceId, auth.sub);
          }

          const filters: MaintenanceDocumentFilters = {
            maintenance_id: maintenanceId,
          };

          const documents = await service.getDocuments(filters);

          HttpResponse(200, false, documents, response);
        }
        break;
      }
      case "POST":
        requirePermission(auth, "maintenance.manage");

        const postDetails = await getRequestBody(request),
          newDocument = await service.createDocument(postDetails, auth.sub);

        HttpResponse(201, false, newDocument, response);
        break;
      case "PATCH":
        requirePermission(auth, "maintenance.manage");

        const patchId = ResourceId(pathnames),
          patchDetails = await getRequestBody(request),
          patchedDocument = await service.editDocument(
            patchId,
            patchDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedDocument, response);
        break;
      case "DELETE":
        requirePermission(auth, "maintenance.manage");

        const deleteId = ResourceId(pathnames);

        await service.deleteDocument(deleteId, auth.sub);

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
