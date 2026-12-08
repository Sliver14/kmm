import { NextRequest, NextResponse } from 'next/server'
import { getSql, checkDatabaseConfigured } from '@/lib/db'
import { ensureAnalyticsTables } from '@/lib/analytics-db'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    if (!checkDatabaseConfigured()) {
      return NextResponse.json({ ok: true, skipped: 'no_database' })
    }

    const rawText = await req.text()
    if (!rawText) {
      return NextResponse.json({ error: 'Empty payload' }, { status: 400 })
    }

    const body = JSON.parse(rawText)
    const {
      sessionId,
      visitorId,
      portal = 'landing',
      eventType = 'page_view',
      route = '/',
      label = null,
      metadata = null,
      userEmail = null,
      userName = null,
      agency = null,
      deviceType = 'Desktop',
      browser = 'Unknown',
      referrer = null,
    } = body || {}

    if (!sessionId || !visitorId) {
      return NextResponse.json({ error: 'sessionId and visitorId are required' }, { status: 400 })
    }

    await ensureAnalyticsTables()
    const sql = getSql()

    await sql`
      INSERT INTO portal_visitor_sessions (
        session_id, visitor_id, user_email, user_name, agency, portal, device_type, browser, referrer, first_seen_at, last_seen_at
      )
      VALUES (
        ${String(sessionId)},
        ${String(visitorId)},
        ${userEmail ? String(userEmail) : null},
        ${userName ? String(userName) : null},
        ${agency ? String(agency) : null},
        ${String(portal)},
        ${String(deviceType)},
        ${String(browser)},
        ${referrer ? String(referrer) : null},
        NOW(),
        NOW()
      )
      ON CONFLICT (session_id) DO UPDATE SET
        last_seen_at = NOW(),
        portal = EXCLUDED.portal,
        user_email = COALESCE(EXCLUDED.user_email, portal_visitor_sessions.user_email),
        user_name = COALESCE(EXCLUDED.user_name, portal_visitor_sessions.user_name),
        agency = COALESCE(EXCLUDED.agency, portal_visitor_sessions.agency)
    `

    // Server-side deduplication: skip identical event for the same session within 10 seconds
    const existingDup = await sql`
      SELECT 1
      FROM portal_engagement_events
      WHERE session_id = ${String(sessionId)}
        AND event_type = ${String(eventType)}
        AND route = ${String(route)}
        AND COALESCE(label, '') = ${label ? String(label) : ''}
        AND created_at >= NOW() - INTERVAL '10 seconds'
      LIMIT 1
    `

    if (existingDup.length > 0) {
      return NextResponse.json({ ok: true, deduplicated: true })
    }

    await sql`
      INSERT INTO portal_engagement_events (
        session_id, visitor_id, portal, event_type, route, label, metadata
      )
      VALUES (
        ${String(sessionId)},
        ${String(visitorId)},
        ${String(portal)},
        ${String(eventType)},
        ${String(route)},
        ${label ? String(label) : null},
        ${metadata ? JSON.stringify(metadata) : null}::jsonb
      )
    `

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error('Analytics track error:', error)
    return NextResponse.json({ ok: false, error: 'Track failed' }, { status: 500 })
  }
}
