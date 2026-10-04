import { useMemo } from "react"
import type { StaffMember } from "@/lib/types"
import { useResourceList } from "./use-resource"

// GET /user is gated only by requireStaff server-side, not staff.manage — any
// authenticated mobile session can resolve a staff id to a name with it.
// Mirrors the web's `staffNames` map in PortalTasks.tsx.
export function useStaffDirectory() {
  const { data: staff, loading } = useResourceList<StaffMember>("/user")

  const nameById = useMemo(() => {
    const map = new Map<string, string>()

    for (const member of staff) map.set(member.id, `${member.first_name} ${member.last_name}`)

    return map
  }, [staff])

  return { staff, nameById, loading }
}
