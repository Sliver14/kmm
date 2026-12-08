import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export const dynamic = 'force-dynamic'

const hasDatabase = Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL)

let tablesEnsured = false

export async function ensureAnalyticsTables() {
  if (!hasDatabase || tablesEnsured) return
  await sql`
    CREATE TABLE IF NOT EXISTS portal_visitor_sessions (
      session_id TEXT PRIMARY KEY,
      visitor_id TEXT NOT NULL,
      user_email TEXT,
      user_name TEXT,
      agency TEXT,
      portal TEXT NOT NULL DEFAULT 'landing',
      device_type TEXT,
      browser TEXT,
      referrer TEXT,
      first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS portal_engagement_events (
      id BIGSERIAL PRIMARY KEY,
      session_id TEXT NOT NULL,
      visitor_id TEXT NOT NULL,
      portal TEXT NOT NULL DEFAULT 'landing',
      event_type TEXT NOT NULL,
      route TEXT NOT NULL,
      label TEXT,
      metadata JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `
  await sql`CREATE INDEX IF NOT EXISTS idx_portal_events_created_at ON portal_engagement_events(created_at DESC)`
  await sql`CREATE INDEX IF NOT EXISTS idx_portal_events_portal_created ON portal_engagement_events(portal, created_at DESC)`
  await sql`CREATE INDEX IF NOT EXISTS idx_portal_sessions_visitor ON portal_visitor_sessions(visitor_id)`
  tablesEnsured = true
}

export async function POST(req: NextRequest) {
  try {
    if (!hasDatabase) {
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
    return NextResponse.json({ ok: false, error: error?.message || 'Track failed' }, { status: 500 })
  }
}
