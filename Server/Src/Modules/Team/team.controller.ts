import { IncomingMessage, ServerResponse } from "node:http";
import {
  authenticate,
  AuthContext,
  requirePermission,
} from "../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  ResourceId,
  ServiceError,
} from "../../Utilities/Http";
import { teamService } from "../../Data Objects/Dto";
import { TeamMemberFilters } from "./team.types";

function tryAuthenticate(request: IncomingMessage): AuthContext | null {
  try {
    return authenticate(request);
  } catch {
    return null;
  }
}

export const TeamController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean);

  const service = teamService;

  try {
    switch (request.method) {
      case "GET": {
        const auth = tryAuthenticate(request),
          isStaff = auth?.type == "staff";

        const resourceId = pathnames[2];

        if (resourceId) {
          const teamMember = await service.getTeamMember(resourceId);

          if (!isStaff && !teamMember.is_published)
            throw new ServiceError("Team member not found", 404);

          HttpResponse(200, false, teamMember, response);
        } else {
          const filters: TeamMemberFilters = isStaff
            ? {}
            : { is_published: true };

          const teamMembers = await service.getTeamMembers(filters);

          HttpResponse(200, false, teamMembers, response);
        }
        break;
      }
      case "POST": {
        const auth = authenticate(request);

        requirePermission(auth, "team.manage");

        const postDetails = await getRequestBody(request),
          newTeamMember = await service.createTeamMember(
            postDetails,
            auth.sub,
          );

        HttpResponse(201, false, newTeamMember, response);
        break;
      }
      case "PATCH": {
        const auth = authenticate(request);

        requirePermission(auth, "team.manage");

        const patchId = ResourceId(pathnames),
          patchDetails = await getRequestBody(request),
          patchedTeamMember = await service.editTeamMember(
            patchId,
            patchDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedTeamMember, response);
        break;
      }
      case "DELETE": {
        const auth = authenticate(request);

        requirePermission(auth, "team.manage");

        const deleteId = ResourceId(pathnames);

        await service.deleteTeamMember(deleteId, auth.sub);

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
