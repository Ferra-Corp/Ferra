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
import { maintenanceService } from "../../../../Data Objects/Dto";
import { MaintenanceFilters } from "./maintenance.types";

export const MaintenanceController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    auth = (request as AuthenticatedRequest).auth!;

  const service = maintenanceService;

  try {
    switch (request.method) {
      case "GET": {
        const resourceId = pathnames[2];

        if (resourceId) {
          const maintenance = await service.getMaintenance(resourceId);

          if (auth.type == "client" && maintenance.client_id != auth.sub)
            throw new ServiceError("Maintenance period not found", 404);

          HttpResponse(200, false, maintenance, response);
        } else {
          const filters: MaintenanceFilters = {
            client_id: requestUrl.searchParams.get("client_id") ?? undefined,
            project_id: requestUrl.searchParams.get("project_id") ?? undefined,
            status:
              (requestUrl.searchParams.get(
                "status",
              ) as MaintenanceFilters["status"]) ?? undefined,
          };

          if (auth.type == "client") filters.client_id = auth.sub;

          const maintenances = await service.getMaintenances(filters);

          HttpResponse(200, false, maintenances, response);
        }
        break;
      }
      case "POST":
        requirePermission(auth, "maintenance.manage");

        const postDetails = await getRequestBody(request),
          newMaintenance = await service.createMaintenance(
            postDetails,
            auth.sub,
          );

        HttpResponse(201, false, newMaintenance, response);
        break;
      case "PATCH":
        requirePermission(auth, "maintenance.manage");

        const patchId = ResourceId(pathnames),
          patchDetails = await getRequestBody(request),
          patchedMaintenance = await service.editMaintenance(
            patchId,
            patchDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedMaintenance, response);
        break;
      case "DELETE":
        requirePermission(auth, "maintenance.manage");

        const deleteId = ResourceId(pathnames);

        await service.deleteMaintenance(deleteId, auth.sub);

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
