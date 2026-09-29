import { Server as HttpServer } from "node:http";
import { Server as SocketIOServer, Socket } from "socket.io";
import { REDIRECT_LINK } from "../Config/Env";
import { db } from "../Config/Db";
import { SessionTokenPayload, verifyAccessToken } from "./Jwt";
import {
  buildProjectHealthPayload,
  ProjectHealthPayload,
} from "../Modules/Project/project.health";
import { Info } from "./Logger";

let io: SocketIOServer | null = null;

type AuthenticatedSocket = Socket & { data: { auth: SessionTokenPayload } };

async function canAccessProject(
  auth: SessionTokenPayload,
  projectId: string,
): Promise<boolean> {
  const projectQuery = await db.query(
    "SELECT client_id FROM project WHERE id=$1 AND deleted_at IS NULL",
    [projectId],
  );

  if (!projectQuery.rowCount) return false;

  if (auth.type == "staff") return true;

  return projectQuery.rows[0].client_id == auth.sub;
}

export function initSocket(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: REDIRECT_LINK,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token || typeof token != "string")
      return next(new Error("Authentication required"));

    try {
      (socket as AuthenticatedSocket).data.auth = verifyAccessToken(token);
      next();
    } catch {
      next(new Error("Invalid or expired session"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const auth = (socket as AuthenticatedSocket).data.auth;

    socket.on("project:subscribe", async (projectId: string) => {
      if (typeof projectId != "string" || projectId.length <= 0) return;

      if (!(await canAccessProject(auth, projectId))) {
        socket.emit("project:error", {
          project_id: projectId,
          message: "Project not found",
        });
        return;
      }

      socket.join(`project:${projectId}`);

      const snapshot = await buildProjectHealthPayload(db, projectId);

      if (snapshot) socket.emit("project:health", snapshot);
    });

    socket.on("project:unsubscribe", (projectId: string) => {
      if (typeof projectId == "string" && projectId.length > 0)
        socket.leave(`project:${projectId}`);
    });
  });

  Info("Socket.IO is attached and listening for connections");

  return io;
}

export function emitProjectHealth(payload: ProjectHealthPayload): void {
  if (!io) return;

  io.to(`project:${payload.project_id}`).emit("project:health", payload);
}

export type ProjectComputePayload = {
  project_id: string;
  cpu_usage: number | null;
  memory_usage_gb: number | null;
  sampled_at: string;
};

export function emitProjectCompute(payload: ProjectComputePayload): void {
  if (!io) return;

  io.to(`project:${payload.project_id}`).emit("project:compute", payload);
}

// Exchange rate data is already public (unauthenticated GET), so this is a
// plain broadcast to every connected socket — no room/access check needed.
// A signal, not a payload: listeners just refetch via the existing GET.
export function emitExchangeRatesUpdated(): void {
  if (!io) return;

  io.emit("exchange-rates:updated");
}
