import { PAYSTACK_SECRET_KEY, REDIRECT_LINK } from "../Config/Env";
import { ServiceError } from "./Http";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

function requireSecretKey(): string {
  if (!PAYSTACK_SECRET_KEY)
    throw new ServiceError("PAYSTACK_SECRET_KEY not configured", 500);

  return PAYSTACK_SECRET_KEY;
}

async function paystackRequest<T>(
  path: string,
  options: { method: "GET" | "POST"; body?: Record<string, unknown> },
): Promise<T> {
  const secretKey = requireSecretKey();

  const response = await fetch(`${PAYSTACK_BASE_URL}${path}`, {
    method: options.method,
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const payload = await response.json();

  if (!response.ok || !payload.status)
    throw new ServiceError(
      payload.message || "Paystack request failed",
      response.status >= 400 && response.status < 500 ? 400 : 502,
    );

  return payload.data as T;
}

export type InitializeTransactionParams = {
  email: string;
  amount: number;
  decimalPlaces: number;
  currency: string;
  reference: string;
  callback_url: string;
  metadata?: Record<string, unknown>;
};

export type InitializeTransactionResult = {
  authorization_url: string;
  access_code: string;
  reference: string;
};

export function initializeTransaction(
  params: InitializeTransactionParams,
): Promise<InitializeTransactionResult> {
  const smallestUnitAmount = Math.round(
    params.amount * 10 ** params.decimalPlaces,
  );

  return paystackRequest<InitializeTransactionResult>(
    "/transaction/initialize",
    {
      method: "POST",
      body: {
        email: params.email,
        amount: smallestUnitAmount,
        currency: params.currency,
        reference: params.reference,
        callback_url: params.callback_url,
        metadata: params.metadata,
      },
    },
  );
}

export type VerifyTransactionResult = {
  status: "success" | "failed" | "abandoned" | string;
  reference: string;
  amount: number;
  currency: string;
  channel: string | null;
  gateway_response: string | null;
  paid_at: string | null;
};

export function verifyTransaction(
  reference: string,
): Promise<VerifyTransactionResult> {
  return paystackRequest<VerifyTransactionResult>(
    `/transaction/verify/${encodeURIComponent(reference)}`,
    { method: "GET" },
  );
}
