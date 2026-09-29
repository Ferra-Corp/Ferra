import { ClientProjectDetail } from "@/components/dashboard/ClientProjectDetail"

export default async function ClientProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <ClientProjectDetail id={id} />
}
