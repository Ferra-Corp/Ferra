import { PortalProjectDetail } from "@/components/dashboard/PortalProjectDetail"

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <PortalProjectDetail id={id} />
}
