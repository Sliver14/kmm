'use client'

import React from 'react'

export function PortalLoader({ label = 'Loading workspace...' }: { label?: string }) {
  return (
    <div className="min-h-screen w-full bg-[#f8f9fa] dark:bg-[#0b0f17] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 size-80 rounded-full bg-blue-500/8 dark:bg-blue-500/10 blur-3xl" />

      <div className="relative z-10 flex flex-col items-center gap-4 text-center">
        {/* Emblem + Smooth Ring Spinner */}
        <div className="relative size-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-slate-200/80 dark:border-white/10" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#2f80ed] dark:border-t-amber-400 animate-spin" />
          <div className="size-11 rounded-full bg-white dark:bg-[#151928] shadow-xs border border-slate-200/60 dark:border-white/10 flex items-center justify-center p-2">
            <img
              src="/kmm-logo.png"
              alt="Kiddies Media Ministry"
              className="size-7 object-contain"
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
            Kiddies Media Ministry
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {label}
          </div>
        </div>
      </div>
    </div>
  )
}
