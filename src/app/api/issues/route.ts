import { NextRequest, NextResponse } from 'next/server'
import { getLeashUser } from '@leash/sdk/server'
import { getIntegrations } from '@leash/sdk/integrations'

/**
 * Server-side integration call.
 *
 * The Leash SDK exposes typed clients for Gmail, Drive, and Calendar today.
 * This route uses Gmail as the example because it has the cleanest typed
 * shape — swap to `integrations.drive.listFiles` or `integrations.calendar.listEvents`
 * as needed, or call `integrations.integration('foo').call(...)` for any
 * provider not yet first-class in the SDK.
 *
 * Auth + per-user OAuth token brokering happens automatically: the leash-auth
 * cookie is forwarded as a Bearer token and the platform resolves the user's
 * provider tokens.
 */
export async function GET(req: NextRequest) {
  try {
    getLeashUser(req)
  } catch {
    return NextResponse.json({ error: 'unauthenticated' }, { status: 401 })
  }

  try {
    const integrations = getIntegrations(req)
    const messages = await integrations.gmail.listMessages({ maxResults: 20 })
    return NextResponse.json(messages)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'integration error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
