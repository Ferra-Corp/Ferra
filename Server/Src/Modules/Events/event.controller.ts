import { IncomingMessage, ServerResponse } from "node:http";
import { eventsService } from "../../Data Objects/Dto";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  ResourceId,
} from "../../Utilities/Http";
import {
  AuthenticatedRequest,
  requirePermission,
  requireStaff,
} from "../../Middleware/Auth";
import { EventFilters } from "./event.types";

export const EventController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    auth = (request as AuthenticatedRequest).auth!;

  const service = eventsService;

  try {
    switch (request.method) {
      case "GET": {
        requireStaff(auth);

        const retrieveResourceId = pathnames[2];

        if (retrieveResourceId) {
          const event = await service.getEvent(retrieveResourceId);

          HttpResponse(200, false, event, response);
        } else {
          const filters: EventFilters = {
            from: requestUrl.searchParams.get("from") ?? undefined,
            to: requestUrl.searchParams.get("to") ?? undefined,
            priority:
              (requestUrl.searchParams.get(
                "priority",
              ) as EventFilters["priority"]) ?? undefined,
          };

          const allEvents = await service.getAllEvents(filters);

          HttpResponse(200, false, allEvents, response);
        }

        break;
      }
      case "POST": {
        requirePermission(auth, "event.create");

        const postEventDetails = await getRequestBody(request),
          newEvent = await service.createEvent(postEventDetails, auth.sub);

        HttpResponse(201, false, newEvent, response);
        break;
      }
      case "PATCH": {
        requirePermission(auth, "event.edit");

        const patchId = ResourceId(pathnames),
          patchEventDetails = await getRequestBody(request),
          patchedEvent = await service.editEvent(
            patchId,
            patchEventDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedEvent, response);
        break;
      }
      case "DELETE": {
        requirePermission(auth, "event.delete");

        const deleteId = ResourceId(pathnames);

        await service.deleteEvent(deleteId, auth.sub);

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
