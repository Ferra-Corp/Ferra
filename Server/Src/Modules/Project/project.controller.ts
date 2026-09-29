import { IncomingMessage, ServerResponse } from "node:http";
import { AuthenticatedRequest, requirePermission } from "../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  ResourceId,
  ServiceError,
} from "../../Utilities/Http";
import { projectService } from "../../Data Objects/Dto";
import { ProjectFilters } from "./project.types";

export const ProjectController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    auth = (request as AuthenticatedRequest).auth!;

  const service = projectService;

  try {
    switch (request.method) {
      case "GET": {
        const resourceId = pathnames[2],
          subResource = pathnames[3];

        if (resourceId && subResource == "compute-history") {
          const owningProject = await service.getProject(resourceId);

          if (auth.type == "client" && owningProject.client_id != auth.sub)
            throw new ServiceError("Project not found", 404);

          const history = await service.getProjectComputeHistory(resourceId);

          HttpResponse(200, false, history, response);
        } else if (resourceId) {
          const resource = await service.getProject(resourceId);

          if (auth.type == "client" && resource.client_id != auth.sub)
            throw new ServiceError("Project not found", 404);

          HttpResponse(200, false, resource, response);
        } else {
          const filters: ProjectFilters = {
            scope:
              (requestUrl.searchParams.get("scope") as ProjectFilters["scope"]) ??
              undefined,
            client_id: requestUrl.searchParams.get("client_id") ?? undefined,
            status:
              (requestUrl.searchParams.get(
                "status",
              ) as ProjectFilters["status"]) ?? undefined,
          };

          if (auth.type == "client") filters.client_id = auth.sub;

          const resources = await service.getProjects(filters);

          HttpResponse(200, false, resources, response);
        }
        break;
      }
      case "POST":
        requirePermission(auth, "project.manage");

        const postProjectDetails = await getRequestBody(request),
          newProjectRecord = await service.createProject(
            postProjectDetails,
            auth.sub,
          );

        HttpResponse(201, false, newProjectRecord, response);
        break;
      case "PATCH":
        requirePermission(auth, "project.manage");

        const patchProjectId = ResourceId(pathnames),
          patchProjectDetails = await getRequestBody(request),
          patchedProjectRecord = await service.editProject(
            patchProjectId,
            patchProjectDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedProjectRecord, response);
        break;
      case "DELETE":
        requirePermission(auth, "project.delete");

        const deleteProjectId = ResourceId(pathnames);

        await service.deleteProject(deleteProjectId, auth.sub);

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
