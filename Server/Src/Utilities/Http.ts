import { IncomingMessage, ServerResponse } from "node:http";

export interface FormattedError {
  statusCode: number;
  message: string;
}

export class ServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 400,
  ) {
    super(message);
    this.name = "Service";
  }
}

export class MiddlewareError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 400,
  ) {
    super(message);
    this.name = "Middleware";
  }
}

export class RepositoryError extends Error {
  constructor(
    message: string,
    public cause?: unknown,
  ) {
    super(message);
    this.name = "Repository";
  }
}

// Every endpoint takes small JSON (file uploads go straight to Cloudinary from
// the browser), so anything bigger is refused rather than held in memory.
const MAX_REQUEST_BODY_BYTES = 1024 * 1024;

export function getRequestBody(request: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    const tooLarge = () =>
      new MiddlewareError("Request body is too large", 413);

    // Reject up front when the client says how big the body is.
    if (Number(request.headers["content-length"]) > MAX_REQUEST_BODY_BYTES) {
      request.resume();
      return reject(tooLarge());
    }

    const chunks: Buffer[] = [];
    let receivedBytes = 0,
      settled = false;

    const onData = (data: Buffer) => {
      receivedBytes += data.length;

      if (receivedBytes > MAX_REQUEST_BODY_BYTES) {
        settled = true;
        chunks.length = 0;
        // Keep reading but stop storing, so the 413 can still be sent.
        request.off("data", onData);
        request.resume();
        return reject(tooLarge());
      }

      chunks.push(data);
    };

    request.on("data", onData);

    request.on("error", (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    });

    request.on("end", () => {
      if (settled) return;
      settled = true;

      try {
        // Decoded once at the end: chunk-by-chunk toString() can split a
        // multi-byte UTF-8 character across two chunks.
        const unparsedRequestBody = Buffer.concat(chunks).toString("utf8");

        resolve(JSON.parse(unparsedRequestBody || "{}"));
      } catch (error) {
        reject(error);
      }
    });
  });
}

export function HttpResponse(
  statusCode: number,
  error: boolean,
  message: any,
  response: ServerResponse<IncomingMessage>,
) {
  if (response.writableEnded) return;

  if (!response.headersSent)
    response.writeHead(statusCode, {
      "content-type": "application/json",
    });

  return response.end(
    JSON.stringify({
      success: error ? false : true,
      message: JSON.stringify(message),
    }),
  );
}

// Postgres' code for "invalid input syntax for type X" — thrown whenever a
// non-UUID string is bound to a uuid column, e.g. a malformed :id in a URL.
const INVALID_TEXT_REPRESENTATION = "22P02";

function isInvalidUuidSyntaxError(error: unknown): boolean {
  const code = (error as { code?: string } | null)?.code;

  if (code === INVALID_TEXT_REPRESENTATION) return true;

  const cause = (error as { cause?: { code?: string } } | null)?.cause;

  return cause?.code === INVALID_TEXT_REPRESENTATION;
}

export function ErrorFormatter(error: Error): FormattedError {
  if (error instanceof ServiceError)
    return { statusCode: error.statusCode, message: error.message };
  else if (error instanceof MiddlewareError)
    return { statusCode: error.statusCode, message: error.message };
  else if (isInvalidUuidSyntaxError(error))
    return { statusCode: 404, message: "Resource not found" };
  else if (error instanceof RepositoryError) {
    console.error(error.message, error.cause ?? error);

    return { statusCode: 500, message: error.message };
  } else {
    console.error(error);

    return { statusCode: 500, message: "An unexpected error occurred" };
  }
}

export const ResourceId = (pathnames: string[]) => {
  if (pathnames.length < 2) throw new Error("Extra argument required");

  return pathnames[2];
};
