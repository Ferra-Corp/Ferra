import { IncomingMessage, ServerResponse } from "node:http";
import { authenticate, requirePermission } from "../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  ResourceId,
} from "../../Utilities/Http";
import { currencyService } from "../../Data Objects/Dto";
import { CurrencyFilters } from "./currency.types";

export const CurrencyController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    code = pathnames[2];

  const service = currencyService;

  try {
    switch (request.method) {
      case "GET": {
        if (code) {
          const currency = await service.getCurrency(code);

          HttpResponse(200, false, currency, response);
        } else {
          const isActiveParam = requestUrl.searchParams.get("is_active"),
            filters: CurrencyFilters = {
              is_active:
                isActiveParam == null ? undefined : isActiveParam == "true",
            };

          const currencies = await service.getCurrencies(filters);

          HttpResponse(200, false, currencies, response);
        }
        break;
      }
      case "POST": {
        const auth = authenticate(request);

        requirePermission(auth, "currency.manage");

        const postDetails = await getRequestBody(request),
          newCurrency = await service.createCurrency(postDetails, auth.sub);

        HttpResponse(201, false, newCurrency, response);
        break;
      }
      case "PATCH": {
        const auth = authenticate(request);

        requirePermission(auth, "currency.manage");

        const patchCode = ResourceId(pathnames),
          patchDetails = await getRequestBody(request),
          patchedCurrency = await service.editCurrency(
            patchCode,
            patchDetails,
            auth.sub,
          );

        HttpResponse(200, false, patchedCurrency, response);
        break;
      }
      case "DELETE": {
        const auth = authenticate(request);

        requirePermission(auth, "currency.manage");

        const deleteCode = ResourceId(pathnames);

        await service.deleteCurrency(deleteCode, auth.sub);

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
