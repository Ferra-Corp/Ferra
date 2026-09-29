import http, { IncomingMessage, ServerResponse } from "http";
import Router from "./Router";
import { db } from "./Src/Config/Db";
import { SERVER_PORT } from "./Src/Config/Env";
import { ErrorMsg, Info } from "./Src/Utilities/Logger";
import { initSocket } from "./Src/Utilities/Socket";
import { startPaymentReconciliation } from "./Src/Modules/Payments/payment.reconciliation";
import { startRailwaySync } from "./Src/Modules/Project/project.railway-sync";
import { startExchangeRateSync } from "./Src/Modules/Exchange Rates/exchange-rate.sync";

const HttpServer = http.createServer(
  (request: IncomingMessage, response: ServerResponse<IncomingMessage>) =>
    Router(request, response),
);

const io = initSocket(HttpServer);
startPaymentReconciliation();
startRailwaySync();
startExchangeRateSync();

HttpServer.listen(SERVER_PORT, () => {
  Info(
    `Server and Database are up and running at port, server is at port:${SERVER_PORT}`,
  );
});

process.on("unhandledRejection", (error) => ErrorMsg(error as Error));
process.on("uncaughtException", (error) => ErrorMsg(error));

let isShuttingDown = false;

function shutdown(signal: string): void {
  if (isShuttingDown) return;

  isShuttingDown = true;

  Info(`${signal} received, shutting down gracefully...`);

  const forceExitTimer = setTimeout(() => {
    ErrorMsg(new Error("Graceful shutdown timed out, forcing exit"));
    process.exit(1);
  }, 10_000);

  io.close();

  HttpServer.close(async (error) => {
    if (error) ErrorMsg(error);

    try {
      await db.close();
    } catch (dbError) {
      ErrorMsg(dbError as Error);
    }

    clearTimeout(forceExitTimer);
    Info("Shutdown complete");
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
