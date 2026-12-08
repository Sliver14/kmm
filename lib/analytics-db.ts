import { getSql, checkDatabaseConfigured } from '@/lib/db'

let tablesEnsured = false

export async function ensureAnalyticsTables() {
  if (!checkDatabaseConfigured() || tablesEnsured) return
  const sql = getSql()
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
