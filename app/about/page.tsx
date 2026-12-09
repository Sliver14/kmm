'use client'

import React from 'react'
import Link from 'next/link'
import { ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react'
import { KmmPageShell } from '@/components/KmmPageShell'

const MANDATE_AREAS = [
  {
    title: 'Child protection & safety',
    desc: 'Promote age-appropriate content, safeguarding principles, responsible representation of children, privacy, and ethical media practices.',
    accent: 'bg-[#ffc21a] text-[#0a1530]',
  },
  {
    title: 'Governance and policy',
    desc: "Establish and maintain policies, governance frameworks, and operating guidelines for children's content.",
    accent: 'bg-[#0a84d6] text-white',
  },
  {
    title: 'Content standards',
    desc: 'Define and communicate expectations for content quality, suitability, consistency, and alignment with ministry values.',
    accent: 'bg-[#ff4f7b] text-white',
  },
  {
    title: 'AI & digital media',
    desc: 'Guide the responsible use of AI-generated content, digital tools, emerging technologies, and related creative workflows.',
    accent: 'bg-[#0a1530] text-white',
  },
  {
    title: 'Training & tools',
    desc: 'Institutional training materials, interactive compliance tools, and qualification for producers, safeguarding auditors, and broadcast reviewers.',
    accent: 'bg-[#d6f0ff] text-[#0a1530]',
  },
  {
    title: 'Collaboration',
    desc: "Facilitate structured collaboration, accountability, and alignment among children's media teams and initiatives.",
    accent: 'bg-[#19c37d] text-[#0a1530]',
  },
  {
    title: 'IP & copyright',
    desc: 'Guidance on ownership, copyright compliance, permissions, licensing, and appropriate use of creative assets.',
    accent: 'bg-[#0a1530] text-[#ffc21a]',
  },
  {
    title: 'Monitoring & review',
    desc: 'Support the implementation, review, and continuous improvement of established policies and standards.',
    accent: 'bg-[#eef4fc] text-[#0a1530]',
  },
]

export default function AboutPage() {
  return (
    <KmmPageShell
      badgeTag="About KMM"
      badge="Governance, Policy & Standards Framework"
      title={
        <>
          About <span>Kiddies Media Ministry</span>
        </>
      }
      subtitle="The institutional governance, policy, and standards framework that children's media works within across Loveworld Kingdom."
      activeNav="about"
    >
      <div className="space-y-12">
        {/* Role & Scope */}
        <section className="sub-grid">
          <div className="kmm-card-dark space-y-5">
            <span className="chipx">What Kiddies Media Ministry does</span>
            <h2
              className="text-2xl sm:text-3xl font-bold text-white"
              style={{ fontFamily: 'var(--display)' }}
            >
              Clarity, spiritual fidelity, and confidence
            </h2>
            <p className="text-sm sm:text-base text-[#c7d5f7] leading-relaxed">
              Guides, coordinates, and establishes the expectations, training materials, practical
              tools, and supporting documents children&apos;s media initiatives follow across
              Loveworld Kingdom.
            </p>
            <div className="pt-2 space-y-2.5 text-sm text-[#e4ecff]">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4 text-[#ffc21a] shrink-0" />
                <span>One IP registry for every title, character, and script</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4 text-[#19c37d] shrink-0" />
                <span>Ownership, consent, and AI-use declarations on record</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4 text-[#8fd8ff] shrink-0" />
                <span>Training, safeguarding audits, and compliance review</span>
              </div>
            </div>
          </div>

          <div className="kmm-card flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#d6f0ff] text-[#005ea8] flex items-center justify-center">
                <ShieldCheck className="size-6" />
              </div>
              <h2
                className="text-2xl font-bold text-[#0a1530]"
                style={{ fontFamily: 'var(--display)' }}
              >
                What Kiddies Media Ministry is not
              </h2>
              <p className="text-sm sm:text-base text-[#55648a] leading-relaxed">
                Kiddies Media Ministry is not a standalone studio that simply produces entertainment
                content without institutional governance. It provides the overarching framework,
                standards, and portals that empower every children&apos;s media unit.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/ip-portal" className="btn sun sm">
                Launch IP Portal
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/onboarding" className="btn night sm">
                Onboard Ministry
              </Link>
            </div>
          </div>
        </section>

        {/* Eight Areas of Responsibility */}
        <section className="space-y-6">
          <div>
            <p className="label">Our mandate</p>
            <h2 className="h2 wide">Eight areas of responsibility</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MANDATE_AREAS.map((area) => (
              <article key={area.title} className="kmm-card p-6 flex flex-col gap-3">
                <span
                  className={`inline-flex self-start px-3 py-1 rounded-full text-xs font-bold ${area.accent}`}
                >
                  Mandate
                </span>
                <h3
                  className="text-lg font-bold text-[#0a1530]"
                  style={{ fontFamily: 'var(--display)' }}
                >
                  {area.title}
                </h3>
                <p className="text-sm text-[#55648a] leading-relaxed">{area.desc}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </KmmPageShell>
  )
}
