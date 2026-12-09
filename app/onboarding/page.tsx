'use client'

import React from 'react'
import { ShieldCheck, Tv, Users2, Phone, Mail, MapPin } from 'lucide-react'
import { KmmPageShell } from '@/components/KmmPageShell'
import { MinistryOnboardingForm } from '@/components/MinistryOnboardingForm'

export default function OnboardingPage() {
  return (
    <KmmPageShell
      badgeTag="Onboarding"
      badge="Peer Agency Registration · Immediate IP Portal Access"
      title={
        <>
          Onboard your <span>Ministry or Department</span>
        </>
      }
      subtitle="Register your ministry entity to receive dedicated IP Portal credentials, catalogue productions, and keep rights, consents, and approvals on one record."
      activeNav="onboarding"
    >
      <div className="sub-grid">
        {/* Left Navy Context & Pillars */}
        <aside className="kmm-card-dark space-y-6">
          <div className="space-y-2">
            <span className="chipx">Official ministry verification</span>
            <h2
              className="text-2xl font-bold text-white tracking-tight"
              style={{ fontFamily: 'var(--display)' }}
            >
              Why onboard your department?
            </h2>
            <p className="text-sm text-[#c7d5f7] leading-relaxed">
              Receive portal credentials to catalogue assets, manage rights, and track approvals
              alongside LoveToons.
            </p>
          </div>

          <div className="space-y-3.5">
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-[#ffc21a] text-[#0a1530] flex items-center justify-center shrink-0">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white mb-0.5">
                  IP Governance &amp; Deeds
                </div>
                <p className="text-xs text-[#b9c8ee] leading-relaxed">
                  Centralized chain-of-title rights, songwriter splits, and international copyright
                  protection.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-[#0a84d6] text-white flex items-center justify-center shrink-0">
                <Tv className="size-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white mb-0.5">
                  Asset Cataloguing &amp; Stewardship
                </div>
                <p className="text-xs text-[#b9c8ee] leading-relaxed">
                  Standardized media classification, metadata stewardship, and structured IP
                  registers across departments.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-[#ff4f7b] text-white flex items-center justify-center shrink-0">
                <Users2 className="size-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white mb-0.5">
                  Dedicated Portal Access
                </div>
                <p className="text-xs text-[#b9c8ee] leading-relaxed">
                  Document and steward children&apos;s media content and related intellectual
                  property on one unified platform.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-white/10 space-y-3 text-xs text-[#dbe6ff]">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#ffc21a]">
                <Phone className="size-3.5" />
              </span>
              <span className="font-semibold">+234 803 000 0000 / Kingschat Direct</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#8fd8ff]">
                <MapPin className="size-3.5" />
              </span>
              <span className="font-semibold">Central Secretariat &amp; Rights Registry</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#19c37d]">
                <Mail className="size-3.5" />
              </span>
              <span className="font-semibold">kmm.secretariat@loveworld.org</span>
            </div>
          </div>
        </aside>

        {/* Right Form Card */}
        <div>
          <MinistryOnboardingForm isDark={false} />
        </div>
      </div>
    </KmmPageShell>
  )
}
