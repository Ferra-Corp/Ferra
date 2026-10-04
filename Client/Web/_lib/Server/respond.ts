import { NextResponse } from "next/server"
import { BackendResult } from "./backend"

// Statuses that must never carry a body, per the Fetch spec - NextResponse.json()
// always serializes one (even for null), which throws if paired with these.
const NULL_BODY_STATUSES = new Set([204, 205, 304])

export function respond<T>(result: BackendResult<T>): NextResponse {
  if (!result.ok)
    return NextResponse.json({ error: result.error }, { status: result.status })

  if (NULL_BODY_STATUSES.has(result.status))
    return new NextResponse(null, { status: result.status })

  return NextResponse.json(result.data, { status: result.status })
}
