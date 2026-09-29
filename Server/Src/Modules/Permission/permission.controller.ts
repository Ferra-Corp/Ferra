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
import { permissionService } from "../../Data Objects/Dto";

export const PermissionController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    auth = (request as AuthenticatedRequest).auth!;

  const service = permissionService;

  try {
    switch (request.method) {
      case "GET":
        requireStaff(auth);

        const resourceId = pathnames[2],
          resource = resourceId
            ? await service.getPermission(resourceId)
            : await service.getPermissions();

        HttpResponse(200, false, resource, response);
        break;
      case "POST":
        requirePermission(auth, "rbac.manage");

        const postDetails = await getRequestBody(request),
          newPermission = await service.createPermission(
            postDetails,
            auth.sub,
          );

        HttpResponse(201, false, newPermission, response);
        break;
      case "PATCH":
        requirePermission(auth, "rbac.manage");

        const patchId = ResourceId(pathnames),
          patchDetails = await getRequestBody(request),
          patchedPermission = await service.editPermission(
            patchId,
            patchDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedPermission, response);
        break;
      case "DELETE":
        requirePermission(auth, "rbac.manage");

        const deleteId = ResourceId(pathnames);

        await service.deletePermission(deleteId, auth.sub);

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
