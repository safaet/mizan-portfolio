import { NextResponse } from "next/server"

import { hasVoterAccess } from "@/lib/voter-auth"
import { getWard } from "@/lib/voters"

/**
 * Serves one ward's roll, and only to a request carrying a valid session
 * cookie. The explorer loads wards on demand rather than shipping all
 * 25,766 records at once, which matters on a phone over mobile data.
 */
export async function GET(_request: Request, context: { params: Promise<{ ward: string }> }) {
  if (!(await hasVoterAccess())) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 })
  }

  const { ward } = await context.params
  const data = await getWard(Number(ward))
  if (!data) {
    return NextResponse.json({ error: "not found" }, { status: 404 })
  }

  return NextResponse.json(data, {
    headers: {
      // Personal data: let the browser reuse it for the session, but never a
      // shared cache, and never a stored copy after the tab closes.
      "Cache-Control": "private, no-store",
    },
  })
}
