import { IncomingMessage, ServerResponse } from "node:http";
import { ErrorFormatter, HttpResponse } from "../../Utilities/Http";
import { publicProjectService } from "../../Data Objects/Dto";

export const PublicProjectController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const service = publicProjectService;

  try {
    switch (request.method) {
      case "GET": {
        const projects = await service.getPublishedProjects();

        HttpResponse(200, false, projects, response);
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
