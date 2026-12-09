'use client'

import { Suspense } from 'react'
import { MainApp } from '@/app/page'
import { PortalLoader } from '@/components/PortalLoader'

export default function IpPortalRoute() {
  return (
    <Suspense fallback={<PortalLoader label="Loading IP Portal..." />}>
      <MainApp initialTab="Dashboard" />
    </Suspense>
  )
}
