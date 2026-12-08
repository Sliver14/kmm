'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

export type PortalKey = 'training' | 'ip_portal' | 'landing'

export function classifyPortal(pathname: string): PortalKey {
  if (!pathname || pathname === '/' || pathname.startsWith('/onboarding')) {
    return 'landing'
  }
  if (pathname.startsWith('/training-portal') || pathname.startsWith('/auth')) {
    return 'training'
  }
  return 'ip_portal'
}

function getOrCreateIds() {
  if (typeof window === 'undefined') return { visitorId: '', sessionId: '' }
  let visitorId = localStorage.getItem('kmm_visitor_id')
  if (!visitorId) {
    visitorId = `vis-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    localStorage.setItem('kmm_visitor_id', visitorId)
  }
  let sessionId = sessionStorage.getItem('kmm_session_id')
  if (!sessionId) {
    sessionId = `ses-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    sessionStorage.setItem('kmm_session_id', sessionId)
  }
  return { visitorId, sessionId }
}

function getUserContext() {
  if (typeof window === 'undefined') return {}
  try {
    const raw =
      localStorage.getItem('kmm_training_user') ||
      localStorage.getItem('kmm_auth_officer') ||
      localStorage.getItem('kmp_user')
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        userEmail: parsed.email || null,
        userName: parsed.name || null,
        agency: parsed.agency || parsed.unit || null,
      }
    }
  } catch {
    // ignore parse errors
  }
  return {}
}

function getDeviceInfo() {
  if (typeof navigator === 'undefined') return { deviceType: 'Desktop', browser: 'Unknown' }
  const ua = navigator.userAgent || ''
  const deviceType = /Mobi|Android|iPhone/i.test(ua)
    ? 'Mobile'
    : /iPad|Tablet/i.test(ua)
      ? 'Tablet'
      : 'Desktop'
  let browser = 'Other'
  if (ua.includes('Edg/')) browser = 'Edge'
  else if (ua.includes('Chrome/')) browser = 'Chrome'
  else if (ua.includes('Safari/') && !ua.includes('Chrome/')) browser = 'Safari'
  else if (ua.includes('Firefox/')) browser = 'Firefox'
  return { deviceType, browser }
}

const recentEventTimestamps = new Map<string, number>()

function normalizeRoute(route: string): string {
  const clean = route.split('?')[0].split('#')[0].replace(/\/+$/, '')
  return clean || '/'
}

export function trackPortalEvent(params: {
  eventType: string
  portal?: PortalKey
  route?: string
  label?: string
  metadata?: Record<string, any>
}) {
  if (typeof window === 'undefined') return
  const pathname = normalizeRoute(params.route || window.location.pathname || '/')
  const portal = params.portal || classifyPortal(pathname)
  const { visitorId, sessionId } = getOrCreateIds()
  if (!visitorId || !sessionId) return

  // Deduplicate identical events within a short window (prevents StrictMode / double-click duplicates)
  const dedupKey = `${sessionId}:${params.eventType}:${pathname}:${params.label || ''}`
  const now = Date.now()
  const cooldownMs = params.eventType === 'page_view' ? 10000 : 5000
  const prevTime = recentEventTimestamps.get(dedupKey)
  if (prevTime && now - prevTime < cooldownMs) {
    return
  }
  recentEventTimestamps.set(dedupKey, now)

  const { userEmail, userName, agency } = getUserContext()
  const { deviceType, browser } = getDeviceInfo()

  const payload = JSON.stringify({
    sessionId,
    visitorId,
    portal,
    eventType: params.eventType,
    route: pathname,
    label: params.label || null,
    metadata: params.metadata || null,
    userEmail: userEmail || null,
    userName: userName || null,
    agency: agency || null,
    deviceType,
    browser,
    referrer: document.referrer || null,
  })

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' })
      navigator.sendBeacon('/api/analytics/track', blob)
      return
    }
  } catch {
    // fallback to fetch
  }

  fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
    keepalive: true,
  }).catch(() => {})
}

export function PortalAnalyticsTracker() {
  const pathname = usePathname()
  const lastTrackedRef = useRef<string>('')

  useEffect(() => {
    if (!pathname) return
    const normalized = normalizeRoute(pathname)
    if (lastTrackedRef.current === normalized) return
    lastTrackedRef.current = normalized
    trackPortalEvent({
      eventType: 'page_view',
      route: normalized,
      portal: classifyPortal(normalized),
      label: `Viewed ${normalized}`,
    })
  }, [pathname])

  return null
}
