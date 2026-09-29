import { IncomingMessage, ServerResponse } from "node:http";
import { authenticate, requirePermission } from "../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  ResourceId,
} from "../../Utilities/Http";
import { siteSettingService } from "../../Data Objects/Dto";

export const SiteSettingController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    key = pathnames[2];

  const service = siteSettingService;

  try {
    switch (request.method) {
      case "GET": {
        if (key) {
          const setting = await service.getSetting(key);

          HttpResponse(200, false, setting, response);
        } else {
          const settings = await service.getSettings();

          HttpResponse(200, false, settings, response);
        }
        break;
      }
      case "PUT": {
        const auth = authenticate(request);

        requirePermission(auth, "settings.manage");

        const settingKey = ResourceId(pathnames),
          body = await getRequestBody(request),
          updated = await service.upsertSetting(settingKey, body, auth.sub);

        HttpResponse(200, false, updated, response);
        break;
      }
      case "DELETE": {
        const auth = authenticate(request);

        requirePermission(auth, "settings.manage");

        const settingKey = ResourceId(pathnames);

        await service.deleteSetting(settingKey, auth.sub);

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
