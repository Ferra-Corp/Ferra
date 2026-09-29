import { IncomingMessage, ServerResponse } from "node:http";
import {
  AuthenticatedRequest,
  requirePermission,
  requireStaff,
} from "../../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
} from "../../../Utilities/Http";
import { clientService } from "../../../Data Objects/Dto";
import { ClientFilters } from "./client.types";

export const ClientController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    clientId = pathnames[2],
    subAction = pathnames[3],
    auth = (request as AuthenticatedRequest).auth!;

  const service = clientService;

  try {
    switch (request.method) {
      case "GET": {
        if (clientId) {
          const isSelf = auth.type == "client" && auth.sub == clientId;

          if (!isSelf) requireStaff(auth);

          const client = await service.getClient(clientId);

          HttpResponse(200, false, client, response);
        } else {
          requireStaff(auth);

          const isActiveParam = requestUrl.searchParams.get("is_active"),
            filters: ClientFilters = {
              is_active:
                isActiveParam == null ? undefined : isActiveParam == "true",
            };

          const clients = await service.getClients(filters);

          HttpResponse(200, false, clients, response);
        }
        break;
      }
      case "PATCH": {
        const isSelf = auth.type == "client" && auth.sub == clientId;

        if (!isSelf) requirePermission(auth, "client.manage");

        const details = await getRequestBody(request),
          updated = await service.editClient(
            clientId,
            details,
            auth.sub,
            auth.type,
          );

        HttpResponse(200, false, updated, response);
        break;
      }
      case "POST": {
        requirePermission(auth, "client.manage");

        if (subAction == "deactivate") {
          const updated = await service.deactivateClient(clientId, auth.sub);

          HttpResponse(200, false, updated, response);
        } else if (subAction == "activate") {
          const updated = await service.activateClient(clientId, auth.sub);

          HttpResponse(200, false, updated, response);
        } else {
          HttpResponse(404, true, "Invalid client action", response);
        }
        break;
      }
      case "DELETE": {
        requirePermission(auth, "client.manage");

        await service.deleteClient(clientId, auth.sub);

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
