'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowLeft, BarChart3, GraduationCap, ShieldCheck } from 'lucide-react'
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard'
import { ThemeToggle } from '@/components/ThemeToggle'

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-white/10 bg-white/90 dark:bg-[#111521]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-blue-600 text-white grid place-items-center shadow-xs">
              <BarChart3 className="size-4" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                KMM Platform Analytics
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Training Portal &amp; IP Portal Insights
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <ShieldCheck className="size-3.5 text-blue-500" />
              <span className="hidden sm:inline">IP Portal</span>
            </Link>
            <Link
              href="/training-portal"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <GraduationCap className="size-3.5 text-amber-500" />
              <span className="hidden sm:inline">Training Portal</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <ArrowLeft className="size-3.5" />
              <span className="hidden sm:inline">Home</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <AnalyticsDashboard />
      </main>
    </div>
  )
}
