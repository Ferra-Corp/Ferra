import { IncomingMessage, ServerResponse } from "node:http";
import { REDIRECT_LINK } from "../../Config/Env";
import { authenticate, requirePermission } from "../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  ServiceError,
} from "../../Utilities/Http";
import { paymentService } from "../../Data Objects/Dto";
import { PaymentFilters } from "./payment.types";
import { rateLimit } from "../../Utilities/RateLimit";
import { getClientIp } from "../../Utilities/RequestIp";

export const PaymentController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    action = pathnames[2];

  const service = paymentService;

  try {
    switch (`${request.method} ${action ?? ""}`.trim()) {
      case "POST initialize": {
        const auth = authenticate(request);

        requirePermission(auth, "payment.manage");

        const body = await getRequestBody(request),
          result = await service.initializePayment(body, auth.sub);

        HttpResponse(201, false, result, response);
        break;
      }
      case "GET callback": {
        rateLimit(`payment-callback:${getClientIp(request)}`, {
          windowMs: 900_000,
          max: 30,
        });

        const reference = requestUrl.searchParams.get("reference");

        if (!reference) {
          HttpResponse(400, true, "reference is required", response);
          break;
        }

        const payment = await service
          .verifyPayment(reference)
          .catch(() => null);

        const redirectUrl = new URL("/client/payments/result", REDIRECT_LINK);

        redirectUrl.searchParams.set("reference", reference);
        redirectUrl.searchParams.set("status", payment?.status ?? "unknown");

        response.writeHead(302, { Location: redirectUrl.toString() });
        response.end();
        break;
      }
      case "GET verify": {
        rateLimit(`payment-verify:${getClientIp(request)}`, {
          windowMs: 900_000,
          max: 30,
        });

        const auth = authenticate(request),
          reference = pathnames[3];

        if (!reference) {
          HttpResponse(400, true, "reference is required", response);
          break;
        }

        const existing = await service.getPaymentByReference(reference);

        if (auth.type == "client" && existing.client_id != auth.sub)
          throw new ServiceError("Payment not found", 404);

        const payment = await service.verifyPayment(reference, {
          id: auth.sub,
          type: auth.type,
        });

        HttpResponse(200, false, payment, response);
        break;
      }
      default: {
        if (request.method == "GET") {
          const resourceId = pathnames[2],
            auth = authenticate(request);

          if (resourceId) {
            const payment = await service.getPayment(resourceId);

            if (auth.type == "client" && payment.client_id != auth.sub)
              throw new ServiceError("Payment not found", 404);

            HttpResponse(200, false, payment, response);
          } else {
            const filters: PaymentFilters = {
              client_id: requestUrl.searchParams.get("client_id") ?? undefined,
              invoice_id:
                requestUrl.searchParams.get("invoice_id") ?? undefined,
              status:
                (requestUrl.searchParams.get(
                  "status",
                ) as PaymentFilters["status"]) ?? undefined,
            };

            if (auth.type == "client") filters.client_id = auth.sub;

            const payments = await service.getPayments(filters);

            HttpResponse(200, false, payments, response);
          }
        } else {
          HttpResponse(405, true, "Invalid HTTP header method", response);
        }
        break;
      }
    }
  } catch (error) {
    const { statusCode, message } = ErrorFormatter(error as any);

    HttpResponse(statusCode, true, message, response);
  }
};
