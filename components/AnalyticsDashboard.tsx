'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Users,
  Eye,
  Activity,
  Monitor,
  Smartphone,
  Tablet,
  RefreshCw,
  Download,
  GraduationCap,
  ShieldCheck,
  Globe,
  TrendingUp,
  Building2,
  Clock,
  ArrowUpRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface AnalyticsSummary {
  totalVisitors: number
  totalSessions: number
  totalPageViews: number
  totalEvents: number
  returningVisitors: number
  dau: number
  wau: number
  mau: number
}

interface PortalBreakdownRow {
  portal: string
  visitors: number
  sessions: number
  page_views: number
  actions: number
  total_events: number
}

interface DailyRow {
  day: string
  total_visitors: number
  training_visitors: number
  ip_visitors: number
  landing_visitors: number
  training_events: number
  ip_events: number
  landing_events: number
}

interface TopRouteRow {
  route: string
  portal: string
  views: number
  unique_visitors: number
}

interface TopEventRow {
  event_type: string
  label: string
  portal: string
  count: number
  unique_visitors: number
}

interface DeviceRow {
  device_type: string
  visitors: number
  sessions: number
}

interface AgencyRow {
  agency: string
  visitors: number
  sessions: number
}

interface ActivityRow {
  id: number
  portal: string
  event_type: string
  route: string
  label: string | null
  created_at: string
  user_name: string | null
  user_email: string | null
  agency: string | null
  device_type: string | null
  browser: string | null
}

function formatPortalLabel(portal: string) {
  if (portal === 'training') return 'Training Portal'
  if (portal === 'ip_portal') return 'IP & Governance Portal'
  return 'Landing / Public'
}

function getPortalBadgeClass(portal: string) {
  if (portal === 'training') {
    return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
  }
  if (portal === 'ip_portal') {
    return 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30'
  }
  return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
}

export function AnalyticsDashboard() {
  const [range, setRange] = useState<'24h' | '7d' | '30d' | '90d'>('30d')
  const [portalFilter, setPortalFilter] = useState<'all' | 'training' | 'ip_portal' | 'landing'>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [noDatabase, setNoDatabase] = useState(false)

  const [summary, setSummary] = useState<AnalyticsSummary>({
    totalVisitors: 0,
    totalSessions: 0,
    totalPageViews: 0,
    totalEvents: 0,
    returningVisitors: 0,
    dau: 0,
    wau: 0,
    mau: 0,
  })
  const [byPortal, setByPortal] = useState<PortalBreakdownRow[]>([])
  const [dailySeries, setDailySeries] = useState<DailyRow[]>([])
  const [topRoutes, setTopRoutes] = useState<TopRouteRow[]>([])
  const [topEvents, setTopEvents] = useState<TopEventRow[]>([])
  const [devices, setDevices] = useState<DeviceRow[]>([])
  const [topAgencies, setTopAgencies] = useState<AgencyRow[]>([])
  const [recentActivity, setRecentActivity] = useState<ActivityRow[]>([])

  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/analytics/summary?range=${range}&portal=${portalFilter}`, {
        cache: 'no-store',
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error('Analytics service is temporarily unavailable.')
      }
      setNoDatabase(Boolean(data.noDatabase))
      setSummary(data.summary)
      setByPortal(data.byPortal || [])
      setDailySeries(data.dailySeries || [])
      setTopRoutes(data.topRoutes || [])
      setTopEvents(data.topEvents || [])
      setDevices(data.devices || [])
      setTopAgencies(data.topAgencies || [])
      setRecentActivity(data.recentActivity || [])
    } catch (err: any) {
      setError(err?.message || 'Unable to load analytics data')
    } finally {
      setLoading(false)
    }
  }, [range, portalFilter])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  const trainingStats = useMemo(
    () => byPortal.find((p) => p.portal === 'training') || { visitors: 0, sessions: 0, page_views: 0, actions: 0, total_events: 0 },
    [byPortal]
  )
  const ipPortalStats = useMemo(
    () => byPortal.find((p) => p.portal === 'ip_portal') || { visitors: 0, sessions: 0, page_views: 0, actions: 0, total_events: 0 },
    [byPortal]
  )
  const landingStats = useMemo(
    () => byPortal.find((p) => p.portal === 'landing') || { visitors: 0, sessions: 0, page_views: 0, actions: 0, total_events: 0 },
    [byPortal]
  )

  const maxDailyVisitors = useMemo(
    () => Math.max(1, ...dailySeries.map((d) => d.total_visitors)),
    [dailySeries]
  )

  const returningRate = useMemo(() => {
    if (!summary.totalVisitors) return 0
    return Math.round((summary.returningVisitors / summary.totalVisitors) * 100)
  }, [summary])

  const handleExportCSV = () => {
    const headers = ['Timestamp', 'Portal', 'Event Type', 'Route', 'Label', 'User Name', 'User Email', 'Agency', 'Device', 'Browser']
    const rows = recentActivity.map((r) => [
      r.created_at,
      formatPortalLabel(r.portal),
      r.event_type,
      r.route,
      r.label || '',
      r.user_name || 'Anonymous',
      r.user_email || '',
      r.agency || 'Public',
      r.device_type || '',
      r.browser || '',
    ])
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kmm_portal_analytics_${range}_${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Visitors &amp; Engagement Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Live traffic, active sessions, and engagement across the Training Portal, IP Portal, and Public Website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Range Selector */}
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151928] p-1">
            {(['24h', '7d', '30d', '90d'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={cn(
                  'px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer',
                  range === r
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Portal Selector */}
          <select
            value={portalFilter}
            onChange={(e) => setPortalFilter(e.target.value as any)}
            className="h-9 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151928] text-slate-800 dark:text-white px-3 text-xs font-semibold outline-none cursor-pointer"
          >
            <option value="all">All Portals</option>
            <option value="training">Training Portal</option>
            <option value="ip_portal">IP &amp; Governance Portal</option>
            <option value="landing">Landing / Public</option>
          </select>

          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading}
            className="h-9 px-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151928] text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={recentActivity.length === 0}
            className="h-9 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="size-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {noDatabase && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800/40 p-4 text-xs text-amber-800 dark:text-amber-300">
          Database connection (`DATABASE_URL`) is not configured in this environment. Connect Neon PostgreSQL to persist and view live visitor telemetry.
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800/40 p-4 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#151928] p-5 space-y-2 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Total Unique Visitors</span>
            <Users className="size-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{summary.totalVisitors}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <span>DAU: <strong className="text-slate-800 dark:text-slate-200">{summary.dau}</strong></span>
            <span>•</span>
            <span>WAU: <strong className="text-slate-800 dark:text-slate-200">{summary.wau}</strong></span>
            <span>•</span>
            <span>MAU: <strong className="text-slate-800 dark:text-slate-200">{summary.mau}</strong></span>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200/80 dark:border-amber-800/40 bg-white dark:bg-[#151928] p-5 space-y-2 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-400 font-semibold">
            <span>Training Portal</span>
            <GraduationCap className="size-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{trainingStats.visitors} <span className="text-xs font-semibold text-slate-400">visitors</span></div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {trainingStats.page_views} views • {trainingStats.actions} engagement actions
          </div>
        </div>

        <div className="rounded-2xl border border-blue-200/80 dark:border-blue-800/40 bg-white dark:bg-[#151928] p-5 space-y-2 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-blue-700 dark:text-blue-400 font-semibold">
            <span>IP &amp; Governance Portal</span>
            <ShieldCheck className="size-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{ipPortalStats.visitors} <span className="text-xs font-semibold text-slate-400">visitors</span></div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {ipPortalStats.page_views} views • {ipPortalStats.actions} engagement actions
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#151928] p-5 space-y-2 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Total Engagement</span>
            <Activity className="size-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{summary.totalEvents}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {summary.totalPageViews} page views • {returningRate}% returning visitors
          </div>
        </div>
      </div>

      {/* Daily Visitors & Dual-Portal Trend */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#151928] p-5 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-blue-600" />
            <h2 className="font-bold text-sm text-slate-900 dark:text-white">Daily Visitors Across Portals</h2>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="size-2.5 rounded-sm bg-amber-500" /> Training Portal
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="size-2.5 rounded-sm bg-blue-600" /> IP Portal
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="size-2.5 rounded-sm bg-emerald-500" /> Landing ({landingStats.visitors})
            </span>
          </div>
        </div>

        {dailySeries.length > 0 ? (
          <div className="h-48 flex items-end gap-2 pt-6 overflow-x-auto pb-1">
            {dailySeries.map((row) => {
              const tHeight = Math.round((row.training_visitors / maxDailyVisitors) * 100)
              const iHeight = Math.round((row.ip_visitors / maxDailyVisitors) * 100)
              const lHeight = Math.round((row.landing_visitors / maxDailyVisitors) * 100)
              return (
                <div
                  key={row.day}
                  className="flex-1 min-w-[28px] flex flex-col items-center gap-1.5 h-full justify-end group"
                  title={`${row.day}: ${row.total_visitors} visitors (Training: ${row.training_visitors}, IP Portal: ${row.ip_visitors}, Landing: ${row.landing_visitors})`}
                >
                  <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 opacity-0 group-hover:opacity-100 transition">
                    {row.total_visitors}
                  </div>
                  <div className="w-full max-w-[34px] flex items-end justify-center gap-0.5 h-32">
                    <div
                      className="flex-1 rounded-t bg-amber-500 transition-all"
                      style={{ height: `${Math.max(row.training_visitors > 0 ? 10 : 2, tHeight)}%` }}
                    />
                    <div
                      className="flex-1 rounded-t bg-blue-600 transition-all"
                      style={{ height: `${Math.max(row.ip_visitors > 0 ? 10 : 2, iHeight)}%` }}
                    />
                    <div
                      className="flex-1 rounded-t bg-emerald-500 transition-all"
                      style={{ height: `${Math.max(row.landing_visitors > 0 ? 10 : 2, lHeight)}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-slate-400">{row.day.slice(5)}</span>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="py-10 text-center text-xs text-slate-400">
            No visitor sessions recorded yet for this range. Browse the Training Portal or IP Portal to generate live telemetry.
          </div>
        )}
      </div>

      {/* Middle Grid: Top Routes, Top Actions, Devices & Ministries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Routes */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#151928] p-5 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Eye className="size-4 text-blue-500" />
              <span>Top Pages &amp; Routes</span>
            </h3>
          </div>
          {topRoutes.length > 0 ? (
            <div className="space-y-2">
              {topRoutes.map((r, idx) => (
                <div key={`${r.route}-${idx}`} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-white/5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={cn('px-2 py-0.5 rounded-full text-[9px] font-bold border shrink-0', getPortalBadgeClass(r.portal))}>
                      {formatPortalLabel(r.portal)}
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 truncate">{r.route}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0 ml-2">
                    <strong className="text-slate-900 dark:text-white">{r.views}</strong> views ({r.unique_visitors} visitors)
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-4">No page views recorded yet.</p>
          )}
        </div>

        {/* Top Engagement Events */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#151928] p-5 space-y-3 shadow-2xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <ArrowUpRight className="size-4 text-amber-500" />
            <span>Top Engagement Actions</span>
          </h3>
          {topEvents.length > 0 ? (
            <div className="space-y-2">
              {topEvents.map((ev, idx) => (
                <div key={`${ev.event_type}-${idx}`} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-white/5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={cn('px-2 py-0.5 rounded-full text-[9px] font-bold border shrink-0', getPortalBadgeClass(ev.portal))}>
                      {ev.event_type}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{ev.label}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0 ml-2">
                    <strong className="text-slate-900 dark:text-white">{ev.count}</strong>x ({ev.unique_visitors} users)
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-4">No interaction events recorded yet (video plays, completions, asset actions).</p>
          )}
        </div>
      </div>

      {/* Devices & Top Ministries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#151928] p-5 space-y-3 shadow-2xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Monitor className="size-4 text-emerald-500" />
            <span>Device Breakdown</span>
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {(['Desktop', 'Mobile', 'Tablet'] as const).map((dev) => {
              const row = devices.find((d) => d.device_type === dev)
              const Icon = dev === 'Mobile' ? Smartphone : dev === 'Tablet' ? Tablet : Monitor
              return (
                <div key={dev} className="rounded-xl border border-slate-100 dark:border-white/10 bg-slate-50 dark:bg-slate-800/40 p-3.5 text-center space-y-1">
                  <Icon className="size-4 mx-auto text-slate-500 dark:text-slate-400" />
                  <div className="text-lg font-black text-slate-900 dark:text-white">{row?.visitors || 0}</div>
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{dev}</div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#151928] p-5 space-y-3 shadow-2xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="size-4 text-purple-500" />
            <span>Active Ministries &amp; Agencies</span>
          </h3>
          {topAgencies.length > 0 ? (
            <div className="space-y-2">
              {topAgencies.map((ag) => (
                <div key={ag.agency} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{ag.agency}</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    <strong className="text-slate-900 dark:text-white">{ag.visitors}</strong> visitors • {ag.sessions} sessions
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-4">No ministry sessions recorded yet.</p>
          )}
        </div>
      </div>

      {/* Live Visitor & Engagement Activity Feed */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#151928] p-5 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="size-4 text-blue-500" />
            <span>Recent Visitor &amp; Engagement Feed</span>
          </h3>
          <span className="text-[11px] text-slate-400">Latest {recentActivity.length} events</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3">Portal</th>
                <th className="py-2.5 px-3">Visitor / Officer</th>
                <th className="py-2.5 px-3">Action / Route</th>
                <th className="py-2.5 px-3">Device</th>
                <th className="py-2.5 px-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {recentActivity.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5">
                  <td className="py-2.5 px-3">
                    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold border', getPortalBadgeClass(item.portal))}>
                      {formatPortalLabel(item.portal)}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {item.user_name || 'Public Visitor'}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {item.agency || item.user_email || 'Unauthenticated'}
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{item.label || item.event_type}</div>
                    <div className="text-[10px] font-mono text-slate-400">{item.route}</div>
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-slate-500 dark:text-slate-400">
                    {item.device_type || 'Desktop'} • {item.browser || 'Web'}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[11px] text-slate-400 font-mono">
                    {new Date(item.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
              {recentActivity.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                    No activity recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
