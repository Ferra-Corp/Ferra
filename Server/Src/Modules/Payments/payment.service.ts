import crypto from "node:crypto";
import { REDIRECT_LINK, SERVER_PUBLIC_URL } from "../../Config/Env";
import { recordAudit } from "../Audit/audit.instance";
import { clientRepo } from "../Client/Definition/client.instance";
import { invoiceRepo } from "../Client/Invoices/invoice.instance";
import { currencyRepo } from "../Currency/currency.instance";
import { exchangeRateRepo } from "../Exchange Rates/exchange-rate.instance";
import { ServiceError } from "../../Utilities/Http";
import { MAIL_TEMPLATES, sendTemplateMail } from "../../Utilities/Mail";
import {
  initializeTransaction,
  verifyTransaction,
} from "../../Utilities/Paystack";
import { resolvePaystackCurrency } from "../../Utilities/PaystackCurrency";
import {
  InitializePaymentResult,
  Payment,
  PaymentActor,
  PaymentFilters,
  PaymentRepository,
  PaymentService,
  PaymentStatus,
  initializePaymentDTO,
} from "./payment.types";

function mapPaystackStatus(status: string): PaymentStatus {
  if (status == "success" || status == "failed" || status == "abandoned")
    return status;

  return "failed";
}

export class PaymentServ implements PaymentService {
  constructor(private repo: PaymentRepository) {}

  async initializePayment(
    dto: initializePaymentDTO,
    actingUserId: string,
  ): Promise<InitializePaymentResult> {
    try {
      if (!dto) throw new ServiceError("Payment details must be provided", 400);

      let clientId: string,
        amount: number,
        currencyCode: string,
        invoiceId: string | null = null;

      if (dto.invoice_id) {
        const invoice = await invoiceRepo.getInvoice(dto.invoice_id);

        if (!invoice) throw new ServiceError("Invoice not found", 404);

        clientId = invoice.client_id;
        amount = invoice.amount;
        currencyCode = invoice.currency;
        invoiceId = invoice.id;
      } else {
        if (!dto.client_id || !dto.amount || !dto.currency)
          throw new ServiceError(
            "client_id, amount, and currency are required when invoice_id is not provided",
            400,
          );

        clientId = dto.client_id;
        amount = dto.amount;
        currencyCode = dto.currency;
      }

      const client = await clientRepo.getClient(clientId);

      if (!client) throw new ServiceError("Client not found", 404);

      const email = dto.email ?? client.email;

      if (!email) throw new ServiceError("email must be provided", 400);

      const currency = await currencyRepo.getCurrency(currencyCode);

      if (!currency) throw new ServiceError("Currency not found", 404);

      if (!currency.is_active)
        throw new ServiceError("Currency is not active", 400);

      const paystackCurrencyCode = resolvePaystackCurrency(currencyCode);

      let paystackAmount = amount,
        paystackCurrency = currency,
        conversion: {
          original_currency: string;
          original_amount: number;
          rate: number;
        } | null = null;

      if (paystackCurrencyCode != currencyCode) {
        const targetCurrency =
          await currencyRepo.getCurrency(paystackCurrencyCode);

        if (!targetCurrency)
          throw new ServiceError(
            `${paystackCurrencyCode} must be configured before initializing a payment in ${currencyCode}`,
            400,
          );

        if (!targetCurrency.is_active)
          throw new ServiceError(`${paystackCurrencyCode} is not active`, 400);

        const rates = await exchangeRateRepo.getExchangeRates({
            base_currency: currencyCode,
            target_currency: paystackCurrencyCode,
          }),
          latestRate = rates[0];

        if (!latestRate)
          throw new ServiceError(
            `No exchange rate configured to convert ${currencyCode} to ${paystackCurrencyCode}`,
            400,
          );

        const rateValue = Number(latestRate.rate);

        paystackAmount = Math.round(Number(amount) * rateValue * 100) / 100;
        paystackCurrency = targetCurrency;
        conversion = {
          original_currency: currencyCode,
          original_amount: amount,
          rate: rateValue,
        };
      }

      if (!SERVER_PUBLIC_URL)
        throw new ServiceError("SERVER_PUBLIC_URL not configured", 500);

      const reference = `pay_${crypto.randomUUID()}`,
        callbackUrl = `${SERVER_PUBLIC_URL}/api/payment/callback?reference=${reference}`,
        clientCallbackUrl = `${REDIRECT_LINK}/client/payments`;

      const paystackResult = await initializeTransaction({
        email,
        amount: paystackAmount,
        decimalPlaces: paystackCurrency.decimal_places,
        currency: paystackCurrency.code,
        reference,
        callback_url: clientCallbackUrl,
        metadata: dto.metadata,
      });

      const paymentMetadata = conversion
        ? { ...(dto.metadata ?? {}), converted_from: conversion }
        : (dto.metadata ?? null);

      const payment = await this.repo.createPayment({
        reference,
        client_id: clientId,
        invoice_id: invoiceId,
        amount: paystackAmount,
        currency: paystackCurrency.code,
        authorization_url: paystackResult.authorization_url,
        metadata: paymentMetadata,
      });

      await recordAudit({
        entity_type: "payment",
        entity_id: payment.id,
        action: "initialize",
        user_id: actingUserId,
        new_values: payment,
      });

      // The client portal's "Pay now" button reads Invoice.payment_url
      // directly — without this, initializing a payment here never actually
      // surfaces a working link on the invoice itself. Always overwrite with
      // the latest link, since a prior attempt may have failed or expired.
      if (invoiceId) {
        await invoiceRepo.editInvoice(invoiceId, {
          payment_url: paystackResult.authorization_url,
        });

        await recordAudit({
          entity_type: "invoice",
          entity_id: invoiceId,
          action: "payment_link_attached",
          user_id: actingUserId,
          new_values: { payment_url: paystackResult.authorization_url },
        });
      }

      const mailResult = await sendTemplateMail(
        email,
        MAIL_TEMPLATES.PAYMENT_REQUEST,
        {
          invoice_id: invoiceId ?? "",
          authorization_url: paystackResult.authorization_url,
        },
      );

      return { payment, email_sent: mailResult.sent };
    } catch (error) {
      throw error;
    }
  }

  async verifyPayment(
    reference: string,
    actor: PaymentActor = { id: null, type: "system" },
  ): Promise<Payment> {
    try {
      if (!reference) throw new ServiceError("Reference must be provided", 400);

      const payment = await this.repo.getPaymentByReference(reference);

      if (!payment) throw new ServiceError("Payment not found", 404);

      const verifyResult = await verifyTransaction(reference),
        status = mapPaystackStatus(verifyResult.status);

      const updated = await this.repo.updatePaymentStatus(reference, {
        status,
        channel: verifyResult.channel,
        gateway_response: verifyResult.gateway_response,
        paid_at: verifyResult.paid_at,
      });

      await recordAudit({
        entity_type: "payment",
        entity_id: payment.id,
        action: "verify",
        actor_type: actor.type,
        user_id: actor.id,
        old_values: { status: payment.status },
        new_values: { status },
      });

      if (status == "success" && payment.invoice_id) {
        await invoiceRepo.editInvoice(payment.invoice_id, {
          status: "paid",
        });

        await recordAudit({
          entity_type: "invoice",
          entity_id: payment.invoice_id,
          action: "auto_paid",
          actor_type: "system",
          user_id: null,
          new_values: { status: "paid" },
        });
      }

      return updated;
    } catch (error) {
      throw error;
    }
  }

  async getPayment(paymentId: string): Promise<Payment> {
    try {
      if (!paymentId)
        throw new ServiceError("Payment id must be provided", 400);

      const payment = await this.repo.getPayment(paymentId);

      if (!payment) throw new ServiceError("Payment not found", 404);

      return payment;
    } catch (error) {
      throw error;
    }
  }

  async getPaymentByReference(reference: string): Promise<Payment> {
    try {
      if (!reference) throw new ServiceError("Reference must be provided", 400);

      const payment = await this.repo.getPaymentByReference(reference);

      if (!payment) throw new ServiceError("Payment not found", 404);

      return payment;
    } catch (error) {
      throw error;
    }
  }

  async getPayments(filters?: PaymentFilters): Promise<Payment[]> {
    try {
      return await this.repo.getPayments(filters);
    } catch (error) {
      throw error;
    }
  }
}
