import { IncomingMessage, ServerResponse } from "node:http";
import {
  AuthenticatedRequest,
  hasPermission,
  requirePermission,
  requireStaff,
} from "../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  MiddlewareError,
} from "../../Utilities/Http";
import { staffService } from "../../Data Objects/Dto";
import { StaffFilters } from "./user.types";

export const UserController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    staffId = pathnames[2],
    subAction = pathnames[3],
    auth = (request as AuthenticatedRequest).auth!;

  const service = staffService;

  try {
    switch (request.method) {
      case "GET": {
        requireStaff(auth);

        if (staffId) {
          const staff = await service.getStaff(staffId);

          HttpResponse(200, false, staff, response);
        } else {
          const isActiveParam = requestUrl.searchParams.get("is_active"),
            filters: StaffFilters = {
              is_active:
                isActiveParam == null ? undefined : isActiveParam == "true",
            };

          const staffs = await service.getStaffs(filters);

          HttpResponse(200, false, staffs, response);
        }
        break;
      }
      case "PATCH": {
        requireStaff(auth);

        const details = await getRequestBody(request),
          isSelf = auth.sub == staffId,
          canManageStaff = hasPermission(auth, "staff.manage"),
          canManageTitle =
            canManageStaff || hasPermission(auth, "staff.title.manage");

        for (const field of Object.keys(details ?? {})) {
          if (field == "job_title") {
            if (!canManageTitle)
              throw new MiddlewareError(
                "Missing permission: staff.title.manage",
                403,
              );
          } else if (!isSelf && !canManageStaff) {
            throw new MiddlewareError("Missing permission: staff.manage", 403);
          }
        }

        const updated = await service.editStaff(staffId, details, auth.sub);

        HttpResponse(200, false, updated, response);
        break;
      }
      case "POST": {
        requirePermission(auth, "staff.manage");

        if (subAction == "deactivate") {
          const updated = await service.deactivateStaff(staffId, auth.sub);

          HttpResponse(200, false, updated, response);
        } else if (subAction == "activate") {
          const updated = await service.activateStaff(staffId, auth.sub);

          HttpResponse(200, false, updated, response);
        } else {
          HttpResponse(404, true, "Invalid staff action", response);
        }
        break;
      }
      case "DELETE": {
        requirePermission(auth, "staff.manage");

        await service.deleteStaff(staffId, auth.sub);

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
