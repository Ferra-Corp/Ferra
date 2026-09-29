import { IncomingMessage, ServerResponse } from "node:http";
import { authenticate, requirePermission } from "../../Middleware/Auth";
import {
  ErrorFormatter,
  getRequestBody,
  HttpResponse,
  MiddlewareError,
} from "../../Utilities/Http";
import { verifyTwoFactorToken } from "../../Utilities/Jwt";
import { authenticationService } from "../../Data Objects/Dto";
import { rateLimit } from "../../Utilities/RateLimit";
import { getClientIp } from "../../Utilities/RequestIp";

type TwoFactorActorSource = {
  sub: string;
  type: "staff" | "client";
  source: "session" | "setup";
};

function resolveTwoFactorActor(
  request: IncomingMessage,
  body: any,
  expectedPurpose: "setup" | "challenge",
): TwoFactorActorSource {
  // An explicit setup_token always wins over any session cookie attached to
  // the request — otherwise a leftover session from testing a different
  // account in the same browser silently hijacks this flow instead of the
  // token the setup link was actually generated for.
  if (body?.setup_token) {
    let decoded;

    try {
      decoded = verifyTwoFactorToken(body.setup_token);
    } catch {
      throw new MiddlewareError("Invalid or expired session", 401);
    }

    if (decoded.purpose != expectedPurpose)
      throw new MiddlewareError("Invalid or expired session", 401);

    return { sub: decoded.sub, type: decoded.type, source: "setup" };
  }

  try {
    const auth = authenticate(request);

    return { sub: auth.sub, type: auth.type, source: "session" };
  } catch {
    throw new MiddlewareError("Authentication required", 401);
  }
}

export const AuthenticationController = async (
  request: IncomingMessage,
  response: ServerResponse<IncomingMessage>,
) => {
  const requestUrl = new URL(request.url!, `http://${request.headers.host}`),
    pathnames = requestUrl.pathname.split("/").filter(Boolean),
    action = pathnames[2];

  const service = authenticationService,
    ip = getClientIp(request);

  try {
    switch (`${request.method} ${action}`) {
      case "POST staff-login": {
        rateLimit(`staff-login:${ip}`, { windowMs: 900_000, max: 10 });

        const dto = await getRequestBody(request),
          result = await service.loginStaff(dto);

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST client-login": {
        rateLimit(`client-login:${ip}`, { windowMs: 900_000, max: 10 });

        const dto = await getRequestBody(request),
          result = await service.loginClient(dto);

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST refresh": {
        rateLimit(`refresh:${ip}`, { windowMs: 900_000, max: 30 });

        const body = await getRequestBody(request),
          result = await service.refresh(body?.refresh_token);

        HttpResponse(200, false, result, response);
        break;
      }
      case "GET me": {
        const auth = authenticate(request);

        HttpResponse(200, false, auth, response);
        break;
      }
      case "POST invite-staff": {
        const auth = authenticate(request);

        requirePermission(auth, "staff.invite");

        const body = await getRequestBody(request),
          result = await service.inviteStaff(
            body?.email,
            body?.role_id,
            auth.sub,
          );

        HttpResponse(201, false, result, response);
        break;
      }
      case "POST invite-client": {
        const auth = authenticate(request);

        requirePermission(auth, "client.invite");

        const body = await getRequestBody(request),
          result = await service.inviteClient(body?.email, auth.sub);

        HttpResponse(201, false, result, response);
        break;
      }
      case "POST accept-staff-invite": {
        rateLimit(`accept-invite:${ip}`, { windowMs: 900_000, max: 10 });

        const body = await getRequestBody(request),
          result = await service.acceptStaffInvite(
            body?.token,
            body?.password,
            body?.first_name,
            body?.last_name,
          );

        HttpResponse(201, false, result, response);
        break;
      }
      case "POST accept-client-invite": {
        rateLimit(`accept-invite:${ip}`, { windowMs: 900_000, max: 10 });

        const body = await getRequestBody(request),
          result = await service.acceptClientInvite(
            body?.token,
            body?.password,
            body?.company_name,
            body?.contact_name,
          );

        HttpResponse(201, false, result, response);
        break;
      }
      case "POST forgot-staff-password": {
        rateLimit(`forgot-password:${ip}`, { windowMs: 900_000, max: 10 });

        const body = await getRequestBody(request),
          result = await service.requestStaffPasswordReset(body?.email);

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST forgot-client-password": {
        rateLimit(`forgot-password:${ip}`, { windowMs: 900_000, max: 10 });

        const body = await getRequestBody(request),
          result = await service.requestClientPasswordReset(body?.email);

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST reset-password": {
        rateLimit(`reset-password:${ip}`, { windowMs: 900_000, max: 10 });

        const body = await getRequestBody(request),
          result = await service.resetPassword({
            token: body?.token,
            new_password: body?.new_password,
            code: body?.code,
          });

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST 2fa-enroll": {
        rateLimit(`2fa-enroll:${ip}`, { windowMs: 900_000, max: 10 });

        const body = await getRequestBody(request),
          actor = resolveTwoFactorActor(request, body, "setup"),
          result = await service.enrollTwoFactor({
            sub: actor.sub,
            type: actor.type,
          });

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST 2fa-confirm": {
        rateLimit(`2fa-confirm:${ip}`, { windowMs: 900_000, max: 10 });

        const body = await getRequestBody(request),
          actor = resolveTwoFactorActor(request, body, "setup"),
          result = await service.confirmTwoFactor(
            { sub: actor.sub, type: actor.type },
            body?.code,
            actor.source,
          );

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST 2fa-skip": {
        rateLimit(`2fa-skip:${ip}`, { windowMs: 900_000, max: 10 });

        const body = await getRequestBody(request),
          result = await service.skipTwoFactorSetup(body?.setup_token);

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST 2fa-verify": {
        rateLimit(`2fa-verify:${ip}`, { windowMs: 900_000, max: 10 });

        const body = await getRequestBody(request),
          result = await service.verifyTwoFactorChallenge(
            body?.challenge_token,
            body?.code,
          );

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST 2fa-disable": {
        rateLimit(`2fa-disable:${ip}`, { windowMs: 900_000, max: 10 });

        const auth = authenticate(request),
          body = await getRequestBody(request),
          result = await service.disableTwoFactor(
            { sub: auth.sub, type: auth.type },
            body?.code,
          );

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST logout": {
        rateLimit(`logout:${ip}`, { windowMs: 900_000, max: 10 });

        const auth = authenticate(request),
          result = await service.logout({ sub: auth.sub, type: auth.type });

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST change-password": {
        rateLimit(`change-password:${ip}`, { windowMs: 900_000, max: 10 });

        const auth = authenticate(request),
          body = await getRequestBody(request),
          result = await service.changePassword(
            { sub: auth.sub, type: auth.type },
            {
              current_password: body?.current_password,
              new_password: body?.new_password,
              code: body?.code,
            },
          );

        HttpResponse(200, false, result, response);
        break;
      }
      case "POST 2fa-admin-disable": {
        rateLimit(`2fa-admin-disable:${ip}`, { windowMs: 900_000, max: 10 });

        const auth = authenticate(request);

        requirePermission(auth, "two_factor.override");

        const body = await getRequestBody(request),
          result = await service.adminDisableTwoFactor(
            { sub: body?.id, type: body?.type },
            auth.sub,
          );

        HttpResponse(200, false, result, response);
        break;
      }
      default:
        HttpResponse(404, true, "Invalid authentication action", response);
        break;
    }
  } catch (error) {
    const { statusCode, message } = ErrorFormatter(error as any);

    HttpResponse(statusCode, true, message, response);
  }
};
