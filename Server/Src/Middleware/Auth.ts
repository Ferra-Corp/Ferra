import { IncomingMessage } from "node:http";
import { MiddlewareError } from "../Utilities/Http";
import {
  ClientTokenPayload,
  SessionTokenPayload,
  StaffTokenPayload,
  verifyAccessToken,
} from "../Utilities/Jwt";

export type AuthContext = SessionTokenPayload;

export type AuthenticatedRequest = IncomingMessage & { auth?: AuthContext };

export function authenticate(request: IncomingMessage): AuthContext {
  const header = request.headers["authorization"];

  if (!header || Array.isArray(header) || !header.startsWith("Bearer "))
    throw new MiddlewareError("Authentication required", 401);

  const token = header.slice("Bearer ".length).trim();

  if (!token) throw new MiddlewareError("Authentication required", 401);

  try {
    return verifyAccessToken(token);
  } catch {
    throw new MiddlewareError("Invalid or expired session", 401);
  }
}

export function requireStaff(
  context: AuthContext,
): asserts context is StaffTokenPayload {
  if (context.type != "staff")
    throw new MiddlewareError("Staff access required", 403);
}

export function requireClient(
  context: AuthContext,
): asserts context is ClientTokenPayload {
  if (context.type != "client")
    throw new MiddlewareError("Client access required", 403);
}

export function requirePermission(
  context: AuthContext,
  permission: string,
): asserts context is StaffTokenPayload {
  requireStaff(context);

  if (!context.permissions.includes(permission))
    throw new MiddlewareError(`Missing permission: ${permission}`, 403);
}

export function hasPermission(context: AuthContext, permission: string): boolean {
  return context.type == "staff" && context.permissions.includes(permission);
}
