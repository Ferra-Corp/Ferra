import { paymentRepo, paymentService } from "../../Data Objects/Dto";
import { Info, Warning } from "../../Utilities/Logger";

const SWEEP_INTERVAL_MS = 15 * 60_000,
  STUCK_THRESHOLD_MINUTES = 20,
  SWEEP_BATCH_SIZE = 25;

export async function runReconciliationSweep(): Promise<void> {
  const stuckPayments = await paymentRepo.getStuckPendingPayments(
    STUCK_THRESHOLD_MINUTES,
    SWEEP_BATCH_SIZE,
  );

  if (stuckPayments.length <= 0) return;

  Info(`Payment reconciliation: re-verifying ${stuckPayments.length} stuck payment(s)`);

  for (let payment of stuckPayments) {
    try {
      await paymentService.verifyPayment(payment.reference, {
        id: null,
        type: "system",
      });
    } catch (error) {
      Warning(
        `Payment reconciliation failed for reference ${payment.reference}: ${(error as Error).message}`,
      );
    }
  }
}

export function startPaymentReconciliation(): void {
  setInterval(() => {
    runReconciliationSweep().catch((error) =>
      Warning(`Payment reconciliation sweep failed: ${(error as Error).message}`),
    );
  }, SWEEP_INTERVAL_MS);

  Info("Payment reconciliation sweep scheduled");
}
