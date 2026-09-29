import { IncomingMessage, ServerResponse } from "node:http";
import {
  AuthenticatedRequest,
  requirePermission,
} from "../../Middleware/Auth";
import { ErrorFormatter, HttpResponse } from "../../Utilities/Http";
import { auditService } from "../../Data Objects/Dto";
import { AuditFilters, AuditActorType } from "./audit.types";

export const AuditController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    entryId = pathnames[2],
    auth = (request as AuthenticatedRequest).auth!;

  const service = auditService;

  try {
    switch (request.method) {
      case "GET": {
        requirePermission(auth, "audit.view");

        if (entryId) {
          const entry = await service.getEntry(entryId);

          HttpResponse(200, false, entry, response);
        } else {
          const filters: AuditFilters = {
            entity_type: requestUrl.searchParams.get("entity_type") ?? undefined,
            entity_id: requestUrl.searchParams.get("entity_id") ?? undefined,
            user_id: requestUrl.searchParams.get("user_id") ?? undefined,
            action: requestUrl.searchParams.get("action") ?? undefined,
            actor_type:
              (requestUrl.searchParams.get("actor_type") as AuditActorType) ??
              undefined,
          };

          const entries = await service.getEntries(filters);

          HttpResponse(200, false, entries, response);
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
