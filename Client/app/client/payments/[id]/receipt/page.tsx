import { PaymentReceipt } from "@/components/dashboard/PaymentReceipt"

export default async function PaymentReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <PaymentReceipt id={id} />
}
