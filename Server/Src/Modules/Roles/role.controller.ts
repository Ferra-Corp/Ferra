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
} from "../../Utilities/Http";
import { roleService } from "../../Data Objects/Dto";

export const RoleController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    roleId = pathnames[2],
    subResource = pathnames[3],
    subResourceId = pathnames[4],
    auth = (request as AuthenticatedRequest).auth!;

  const service = roleService;

  try {
    switch (request.method) {
      case "GET": {
        requireStaff(auth);

        if (roleId && subResource == "users") {
          const users = await service.getUsersForRole(roleId);

          HttpResponse(200, false, users, response);
        } else if (roleId) {
          const role = await service.getRole(roleId);

          HttpResponse(200, false, role, response);
        } else {
          const roles = await service.getRoles();

          HttpResponse(200, false, roles, response);
        }
        break;
      }
      case "POST": {
        requirePermission(auth, "rbac.manage");

        if (roleId && subResource == "permissions") {
          const body = await getRequestBody(request),
            updatedRole = await service.attachPermission(
              roleId,
              body?.permission_id,
              auth.sub,
            );

          HttpResponse(200, false, updatedRole, response);
        } else if (roleId && subResource == "users") {
          const body = await getRequestBody(request);

          await service.assignUserRole(body?.user_id, roleId, auth.sub);

          HttpResponse(201, false, null, response);
        } else {
          const postDetails = await getRequestBody(request),
            newRole = await service.createRole(postDetails, auth.sub);

          HttpResponse(201, false, newRole, response);
        }
        break;
      }
      case "PATCH": {
        requirePermission(auth, "rbac.manage");

        const patchDetails = await getRequestBody(request),
          updatedRole = await service.editRole(roleId, patchDetails, auth.sub);

        HttpResponse(200, false, updatedRole, response);
        break;
      }
      case "DELETE": {
        requirePermission(auth, "rbac.manage");

        if (subResource == "permissions" && subResourceId) {
          const updatedRole = await service.detachPermission(
            roleId,
            subResourceId,
            auth.sub,
          );

          HttpResponse(200, false, updatedRole, response);
        } else if (subResource == "users" && subResourceId) {
          await service.removeUserRole(subResourceId, roleId, auth.sub);

          HttpResponse(204, false, null, response);
        } else {
          await service.deleteRole(roleId, auth.sub);

          HttpResponse(204, false, null, response);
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
