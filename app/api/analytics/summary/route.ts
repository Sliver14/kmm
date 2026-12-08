import { NextRequest, NextResponse } from 'next/server'
import { getSql, checkDatabaseConfigured } from '@/lib/db'
import { ensureAnalyticsTables } from '@/lib/analytics-db'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    if (!checkDatabaseConfigured()) {
      return NextResponse.json({
        success: true,
        noDatabase: true,
        summary: {
          totalVisitors: 0,
          totalSessions: 0,
          totalPageViews: 0,
          totalEvents: 0,
          returningVisitors: 0,
          dau: 0,
          wau: 0,
          mau: 0,
        },
        byPortal: [],
        dailySeries: [],
        topRoutes: [],
        topEvents: [],
        devices: [],
        topAgencies: [],
        recentActivity: [],
      })
    }

    await ensureAnalyticsTables()
    const sql = getSql()

    const url = new URL(req.url)
    const rangeParam = url.searchParams.get('range') || '30d'
    const portalParam = url.searchParams.get('portal') || 'all'

    const days = rangeParam === '24h' ? 1 : rangeParam === '7d' ? 7 : rangeParam === '90d' ? 90 : 30
    const portalFilter = portalParam !== 'all' ? portalParam : null

    const [kpiRow] = await sql`
      SELECT
        COUNT(DISTINCT visitor_id)::int AS total_visitors,
        COUNT(DISTINCT session_id)::int AS total_sessions,
        COUNT(*) FILTER (WHERE event_type = 'page_view')::int AS total_page_views,
        COUNT(*)::int AS total_events
      FROM portal_engagement_events
      WHERE created_at >= NOW() - make_interval(days => ${days}::int)
        AND (${portalFilter}::text IS NULL OR portal = ${portalFilter})
    `

    const [returningRow] = await sql`
      SELECT COUNT(*)::int AS returning_visitors
      FROM (
        SELECT visitor_id
        FROM portal_engagement_events
        WHERE created_at >= NOW() - make_interval(days => ${days}::int)
          AND (${portalFilter}::text IS NULL OR portal = ${portalFilter})
        GROUP BY visitor_id
        HAVING COUNT(DISTINCT DATE(created_at)) > 1 OR COUNT(DISTINCT session_id) > 1
      ) t
    `

    const [activeWindows] = await sql`
      SELECT
        COUNT(DISTINCT visitor_id) FILTER (WHERE created_at >= NOW() - INTERVAL '1 day')::int AS dau,
        COUNT(DISTINCT visitor_id) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS wau,
        COUNT(DISTINCT visitor_id) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')::int AS mau
      FROM portal_engagement_events
      WHERE (${portalFilter}::text IS NULL OR portal = ${portalFilter})
    `

    const byPortal = await sql`
      SELECT
        portal,
        COUNT(DISTINCT visitor_id)::int AS visitors,
        COUNT(DISTINCT session_id)::int AS sessions,
        COUNT(*) FILTER (WHERE event_type = 'page_view')::int AS page_views,
        COUNT(*) FILTER (WHERE event_type != 'page_view')::int AS actions,
        COUNT(*)::int AS total_events
      FROM portal_engagement_events
      WHERE created_at >= NOW() - make_interval(days => ${days}::int)
      GROUP BY portal
      ORDER BY total_events DESC
    `

    const dailySeries = await sql`
      SELECT
        TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS day,
        COUNT(DISTINCT visitor_id)::int AS total_visitors,
        COUNT(DISTINCT visitor_id) FILTER (WHERE portal = 'training')::int AS training_visitors,
        COUNT(DISTINCT visitor_id) FILTER (WHERE portal = 'ip_portal')::int AS ip_visitors,
        COUNT(DISTINCT visitor_id) FILTER (WHERE portal = 'landing')::int AS landing_visitors,
        COUNT(*) FILTER (WHERE portal = 'training')::int AS training_events,
        COUNT(*) FILTER (WHERE portal = 'ip_portal')::int AS ip_events,
        COUNT(*) FILTER (WHERE portal = 'landing')::int AS landing_events
      FROM portal_engagement_events
      WHERE created_at >= NOW() - make_interval(days => ${days}::int)
        AND (${portalFilter}::text IS NULL OR portal = ${portalFilter})
      GROUP BY DATE_TRUNC('day', created_at)
      ORDER BY DATE_TRUNC('day', created_at) ASC
    `

    const topRoutes = await sql`
      SELECT
        route,
        portal,
        COUNT(*) FILTER (WHERE event_type = 'page_view')::int AS views,
        COUNT(DISTINCT visitor_id)::int AS unique_visitors
      FROM portal_engagement_events
      WHERE created_at >= NOW() - make_interval(days => ${days}::int)
        AND (${portalFilter}::text IS NULL OR portal = ${portalFilter})
      GROUP BY route, portal
      ORDER BY views DESC, unique_visitors DESC
      LIMIT 12
    `

    const topEvents = await sql`
      SELECT
        event_type,
        COALESCE(label, event_type) AS label,
        portal,
        COUNT(*)::int AS count,
        COUNT(DISTINCT visitor_id)::int AS unique_visitors
      FROM portal_engagement_events
      WHERE created_at >= NOW() - make_interval(days => ${days}::int)
        AND event_type != 'page_view'
        AND (${portalFilter}::text IS NULL OR portal = ${portalFilter})
      GROUP BY event_type, COALESCE(label, event_type), portal
      ORDER BY count DESC
      LIMIT 15
    `

    const devices = await sql`
      SELECT
        COALESCE(device_type, 'Desktop') AS device_type,
        COUNT(DISTINCT visitor_id)::int AS visitors,
        COUNT(*)::int AS sessions
      FROM portal_visitor_sessions
      WHERE last_seen_at >= NOW() - make_interval(days => ${days}::int)
        AND (${portalFilter}::text IS NULL OR portal = ${portalFilter})
      GROUP BY COALESCE(device_type, 'Desktop')
      ORDER BY visitors DESC
    `

    const topAgencies = await sql`
      SELECT
        COALESCE(NULLIF(TRIM(agency), ''), 'Public / Unauthenticated') AS agency,
        COUNT(DISTINCT visitor_id)::int AS visitors,
        COUNT(DISTINCT session_id)::int AS sessions
      FROM portal_visitor_sessions
      WHERE last_seen_at >= NOW() - make_interval(days => ${days}::int)
        AND (${portalFilter}::text IS NULL OR portal = ${portalFilter})
      GROUP BY COALESCE(NULLIF(TRIM(agency), ''), 'Public / Unauthenticated')
      ORDER BY visitors DESC
      LIMIT 10
    `

    const recentActivity = await sql`
      SELECT
        e.id,
        e.portal,
        e.event_type,
        e.route,
        e.label,
        e.created_at,
        s.user_name,
        s.user_email,
        s.agency,
        s.device_type,
        s.browser
      FROM portal_engagement_events e
      LEFT JOIN portal_visitor_sessions s ON e.session_id = s.session_id
      WHERE (${portalFilter}::text IS NULL OR e.portal = ${portalFilter})
      ORDER BY e.created_at DESC
      LIMIT 35
    `

    return NextResponse.json({
      success: true,
      range: rangeParam,
      portal: portalParam,
      summary: {
        totalVisitors: kpiRow?.total_visitors || 0,
        totalSessions: kpiRow?.total_sessions || 0,
        totalPageViews: kpiRow?.total_page_views || 0,
        totalEvents: kpiRow?.total_events || 0,
        returningVisitors: returningRow?.returning_visitors || 0,
        dau: activeWindows?.dau || 0,
        wau: activeWindows?.wau || 0,
        mau: activeWindows?.mau || 0,
      },
      byPortal,
      dailySeries,
      topRoutes,
      topEvents,
      devices,
      topAgencies,
      recentActivity,
    })
  } catch (error: any) {
    console.error('Analytics summary error:', error)
    return NextResponse.json(
      { success: false, error: 'Unable to load analytics data right now. Please check your database connection.' },
      { status: 500 }
    )
  }
}
