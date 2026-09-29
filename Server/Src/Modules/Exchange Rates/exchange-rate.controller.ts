import { IncomingMessage, ServerResponse } from "node:http";
import { authenticate, requirePermission } from "../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  ResourceId,
} from "../../Utilities/Http";
import { exchangeRateService } from "../../Data Objects/Dto";
import { ExchangeRateFilters } from "./exchange-rate.types";

export const ExchangeRateController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    resourceId = pathnames[2];

  const service = exchangeRateService;

  try {
    switch (request.method) {
      case "GET": {
        if (resourceId) {
          const exchangeRate = await service.getExchangeRate(resourceId);

          HttpResponse(200, false, exchangeRate, response);
        } else {
          const filters: ExchangeRateFilters = {
            base_currency:
              requestUrl.searchParams.get("base_currency") ?? undefined,
            target_currency:
              requestUrl.searchParams.get("target_currency") ?? undefined,
            rate_date: requestUrl.searchParams.get("rate_date") ?? undefined,
          };

          const exchangeRates = await service.getExchangeRates(filters);

          HttpResponse(200, false, exchangeRates, response);
        }
        break;
      }
      case "POST": {
        const auth = authenticate(request);

        requirePermission(auth, "exchange_rate.manage");

        const postDetails = await getRequestBody(request),
          newExchangeRate = await service.createExchangeRate(
            postDetails,
            auth.sub,
          );

        HttpResponse(201, false, newExchangeRate, response);
        break;
      }
      case "PATCH": {
        const auth = authenticate(request);

        requirePermission(auth, "exchange_rate.manage");

        const patchId = ResourceId(pathnames),
          patchDetails = await getRequestBody(request),
          patchedExchangeRate = await service.editExchangeRate(
            patchId,
            patchDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedExchangeRate, response);
        break;
      }
      case "DELETE": {
        const auth = authenticate(request);

        requirePermission(auth, "exchange_rate.manage");

        const deleteId = ResourceId(pathnames);

        await service.deleteExchangeRate(deleteId, auth.sub);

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
