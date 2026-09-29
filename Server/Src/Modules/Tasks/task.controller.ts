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
import { taskService } from "../../Data Objects/Dto";
import { TaskFilters } from "./task.types";

export const TaskController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    auth = (request as AuthenticatedRequest).auth!;

  const service = taskService;

  try {
    switch (request.method) {
      case "GET":
        requireStaff(auth);

        const resourceId = pathnames[2];

        if (resourceId) {
          const resource = await service.getTask(resourceId);

          HttpResponse(200, false, resource, response);
        } else {
          const filters: TaskFilters = {
            project_id: requestUrl.searchParams.get("project_id") ?? undefined,
            assignee_id:
              requestUrl.searchParams.get("assignee_id") ?? undefined,
            status:
              (requestUrl.searchParams.get("status") as TaskFilters["status"]) ??
              undefined,
          };

          const resources = await service.getTasks(filters);

          HttpResponse(200, false, resources, response);
        }
        break;
      case "POST":
        requirePermission(auth, "task.manage");

        const postTaskDetails = await getRequestBody(request),
          newTaskRecord = await service.createTask(postTaskDetails, auth.sub);

        HttpResponse(201, false, newTaskRecord, response);
        break;
      case "PATCH":
        requirePermission(auth, "task.manage");

        const patchTaskId = ResourceId(pathnames),
          patchTaskDetails = await getRequestBody(request),
          patchedTaskRecord = await service.editTask(
            patchTaskId,
            patchTaskDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedTaskRecord, response);
        break;
      case "DELETE":
        requirePermission(auth, "task.manage");

        const deleteTaskId = ResourceId(pathnames);

        await service.deleteTask(deleteTaskId, auth.sub);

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
