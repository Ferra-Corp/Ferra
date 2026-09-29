import { IncomingMessage } from "node:http";

// Behind the ngrok tunnel, remoteAddress is ngrok's own forwarding connection, not the real client — trust x-forwarded-for instead since the tunnel is the only path in.
export function getClientIp(request: IncomingMessage): string {
  const forwarded = request.headers["x-forwarded-for"];

  if (typeof forwarded == "string" && forwarded.length > 0)
    return forwarded.split(",")[0].trim();

  return request.socket.remoteAddress ?? "unknown";
}
