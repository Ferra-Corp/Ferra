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
import { proposalService } from "../../../Data Objects/Dto";
import { ProposalFilters } from "./proposal.types";

export const ProposalController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    auth = (request as AuthenticatedRequest).auth!;

  const service = proposalService;

  try {
    switch (request.method) {
      case "GET": {
        const resourceId = pathnames[2];

        if (resourceId) {
          const proposal = await service.getProposal(resourceId);

          if (auth.type == "client" && proposal.client_id != auth.sub)
            throw new ServiceError("Proposal not found", 404);

          HttpResponse(200, false, proposal, response);
        } else {
          const filters: ProposalFilters = {
            client_id: requestUrl.searchParams.get("client_id") ?? undefined,
            project_id: requestUrl.searchParams.get("project_id") ?? undefined,
            status:
              (requestUrl.searchParams.get(
                "status",
              ) as ProposalFilters["status"]) ?? undefined,
          };

          if (auth.type == "client") filters.client_id = auth.sub;

          const proposals = await service.getProposals(filters);

          HttpResponse(200, false, proposals, response);
        }
        break;
      }
      case "POST":
        requirePermission(auth, "proposal.manage");

        const postDetails = await getRequestBody(request),
          newProposal = await service.createProposal(postDetails, auth.sub);

        HttpResponse(201, false, newProposal, response);
        break;
      case "PATCH": {
        const resourceId = pathnames[2],
          subResource = pathnames[3];

        if (resourceId && subResource == "respond") {
          if (auth.type != "client")
            throw new ServiceError(
              "Only a client can respond to a proposal",
              403,
            );

          const respondBody = await getRequestBody(request),
            respondedProposal = await service.respondToProposal(
              resourceId,
              auth.sub,
              respondBody?.status,
            );

          HttpResponse(200, false, respondedProposal, response);
          break;
        }

        requirePermission(auth, "proposal.manage");

        const patchId = ResourceId(pathnames),
          patchDetails = await getRequestBody(request),
          patchedProposal = await service.editProposal(
            patchId,
            patchDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedProposal, response);
        break;
      }
      case "DELETE":
        requirePermission(auth, "proposal.manage");

        const deleteId = ResourceId(pathnames);

        await service.deleteProposal(deleteId, auth.sub);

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
