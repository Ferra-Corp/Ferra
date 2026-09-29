import { IncomingMessage, ServerResponse } from "node:http";
import { authenticate, AuthenticatedRequest } from "./Src/Middleware/Auth";
import { ErrorFormatter, HttpResponse } from "./Src/Utilities/Http";
import { Routes } from "./Routes";
import { REDIRECT_LINK } from "./Src/Config/Env";
import { rateLimit } from "./Src/Utilities/RateLimit";
import { getClientIp } from "./Src/Utilities/RequestIp";

export default function Router(
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) {
  try {
    const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
      pathnames = requestUrl.pathname.split("/").filter(Boolean),
      routePath = pathnames[1];

    response.setHeader(
      "Access-Control-Allow-Methods",
      "GET,POST,PUT,PATCH,OPTIONS,DELETE",
    );
    response.setHeader("Access-Control-Allow-Credentials", "true");
    response.setHeader("Access-Control-Allow-Origin", `${REDIRECT_LINK}`);
    response.setHeader(
      "Access-Control-Allow-Headers",
      "accept,content-type,content-length,authorization",
    );

    if (request.method == "OPTIONS") return HttpResponse(204, false, null, response);

    rateLimit(`global:${getClientIp(request)}`, { windowMs: 60_000, max: 120 });

    if (!routePath) HttpResponse(404, true, "Invalid api route", response);

    for (let route of Routes) {
      if (route.name == routePath) {
        if (route.protected)
          (request as AuthenticatedRequest).auth = authenticate(request);

        return route.controller(request, response);
      }
    }

    HttpResponse(404, true, "Invalid api route", response);
  } catch (error) {
    const { statusCode, message } = ErrorFormatter(error as Error);

    HttpResponse(statusCode, true, message, response);
  }
}
