'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ApkDownloadModal } from '@/components/ApkDownloadModal'
import '@/app/landing-v2.css'

const PORTAL_FUNCTIONS = [
  {
    id: 1,
    title: "Children's media and IP registry",
    desc: 'Record key productions, titles, characters, scripts, music, graphics, animations, formats, applications, and other intellectual assets.',
    label: 'Registry',
    value: 'Animated episode · script, music, graphics, characters',
  },
  {
    id: 2,
    title: 'Ownership and provenance records',
    desc: "Identify creators, contributing ministries, production dates, source materials, and the chain of development.",
    label: 'Provenance',
    value: "Studio team, Children's Ministry · produced Oct 2026 · original script",
  },
  {
    id: 3,
    title: 'AI-use declarations',
    desc: 'Record whether AI was used, the tool, its purpose, the human contribution, and any external material introduced.',
    label: 'AI use',
    value: 'Yes · storyboard tool · final art and script by people',
  },
  {
    id: 4,
    title: 'Rights and consent management',
    desc: 'Store or reference agreements, licences, parental consents, performer releases, vendor contracts, and permissions.',
    label: 'Rights',
    value: '4 performer releases · 2 parental consents · 1 vendor contract',
  },
  {
    id: 5,
    title: 'Source-file and version control',
    desc: 'Preserve approved masters, editable files, prompts, drafts, and final versions where appropriate.',
    label: 'Files',
    value: 'Approved master v4 · 3 editable files · prompts saved',
  },
  {
    id: 6,
    title: 'Content-review workflow',
    desc: 'Route high-risk or sensitive productions for review by KMM, Legal, and other authorised offices.',
    label: 'Review',
    value: 'Sent to KMM and Legal · in progress',
  },
  {
    id: 7,
    title: 'IP-priority classification',
    desc: 'Identify flagship or commercially valuable assets that need immediate protection.',
    label: 'Priority',
    value: 'Flagship · protect now',
  },
  {
    id: 8,
    title: 'Monitoring and alerts',
    desc: 'Flag missing documentation, uncertain ownership, unauthorised reuse, expiring permissions, or potential duplication.',
    label: 'Alerts',
    value: '1 licence expires in 30 days',
  },
  {
    id: 9,
    title: 'Audit trail',
    desc: 'Show who submitted, reviewed, approved, modified, or released an asset.',
    label: 'Audit trail',
    value: 'Submitted, reviewed, and approved · 3 sign-offs',
  },
  {
    id: 10,
    title: 'Portfolio intelligence',
    desc: "Give KMM a reliable picture of the Nation's children's-media assets: their status, reach, commercial potential, and protection gaps.",
    label: 'Portfolio',
    value: 'Counted in the Nation view: status, reach, gaps',
  },
] as const

const AUDIT_ITEMS = [
  'Minors appear only with signed release deeds',
  'Content has an age rating before release',
  "Children's personal data is protected",
  'Voice and likeness permissions are documented',
  'Scripture references are checked for fidelity',
] as const

const ENQUIRY_TYPES = [
  'General enquiries',
  'Governance and policy',
  'Content standards and copyright',
  'Training and capacity development',
  'Partnerships',
  'Technical support',
] as const

type TrainingTab = 'materials' | 'tools' | 'documents'

export default function KmmLandingPage() {
  const [hasTrainingAuth, setHasTrainingAuth] = useState(false)
  const [isApkModalOpen, setIsApkModalOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeFn, setActiveFn] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<TrainingTab>('materials')
  const [auditChecks, setAuditChecks] = useState<boolean[]>([false, false, false, false, false])
  const [activeEnquiry, setActiveEnquiry] = useState<string>('General enquiries')
  const [copiedEmail, setCopiedEmail] = useState(false)

  const barRef = useRef<HTMLDivElement | null>(null)
  const snowRef = useRef<HTMLCanvasElement | null>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const trainingPortalHref = hasTrainingAuth ? '/training-portal' : '/auth'

  // Enforce light mode & read training auth state
  useEffect(() => {
    const html = document.documentElement
    html.classList.remove('dark')
    html.classList.add('light')
    html.style.colorScheme = 'light'

    try {
      const savedUser = localStorage.getItem('kmm_training_user')
      setHasTrainingAuth(Boolean(savedUser))
    } catch {
      setHasTrainingAuth(false)
    }
  }, [])

  // Scroll progress bar
  useEffect(() => {
    const updateProgress = () => {
      const bar = barRef.current
      if (!bar) return
      const h = document.documentElement
      const denom = h.scrollHeight - h.clientHeight
      const ratio = denom > 0 ? h.scrollTop / denom : 0
      bar.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`
    }

    window.addEventListener('scroll', updateProgress, { passive: true })
    updateProgress()
    return () => window.removeEventListener('scroll', updateProgress)
  }, [])

  // Subtle snowfall canvas (respects prefers-reduced-motion)
  useEffect(() => {
    const canvas = snowRef.current
    if (!canvas) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let rafId = 0
    const flakes: Array<{ x: number; y: number; r: number; v: number; d: number; s: number }> = []

    const makeFlake = (randomY: boolean) => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -8,
      r: Math.random() * 2 + 0.8,
      v: Math.random() * 0.6 + 0.3,
      d: Math.random() * Math.PI * 2,
      s: Math.random() * 0.6 + 0.2,
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const target = Math.round(Math.min(60, width / 22))
      while (flakes.length < target) flakes.push(makeFlake(true))
      flakes.length = target
    }

    const tick = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = 'rgba(255,255,255,.75)'
      for (let i = 0; i < flakes.length; i++) {
        const p = flakes[i]
        p.y += p.v
        p.d += 0.012
        p.x += Math.sin(p.d) * p.s
        if (p.y > height + 8) {
          flakes[i] = makeFlake(false)
        }
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('resize', resize)
    resize()
    tick()

    return () => {
      window.removeEventListener('resize', resize)
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  // Audit ring calculations
  const checkedCount = auditChecks.filter(Boolean).length
  const auditPercent = Math.round((checkedCount / AUDIT_ITEMS.length) * 100)
  const auditColor =
    auditPercent === 100
      ? 'var(--mint)'
      : auditPercent >= 60
        ? 'var(--sun)'
        : auditPercent > 0
          ? 'var(--coral)'
          : 'var(--blue)'
  const auditVerdict =
    checkedCount === 0
      ? 'Start the audit'
      : auditPercent < 60
        ? 'Needs work'
        : auditPercent < 100
          ? 'Nearly there'
          : 'Ready for review'

  const handleToggleAudit = (index: number) => {
    setAuditChecks((prev) => prev.map((v, i) => (i === index ? !v : v)))
  }

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const order: TrainingTab[] = ['materials', 'tools', 'documents']
    const idx = order.indexOf(activeTab)
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      const next = (idx + 1) % order.length
      setActiveTab(order[next])
      tabRefs.current[next]?.focus()
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      const prev = (idx - 1 + order.length) % order.length
      setActiveTab(order[prev])
      tabRefs.current[prev]?.focus()
    }
  }

  const handleTilePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('governance@kiddiesmediaministry.org')
    } catch {
      // Ignore clipboard permission errors in non-HTTPS contexts
    }
    setCopiedEmail(true)
    window.setTimeout(() => setCopiedEmail(false), 1800)
  }

  const closeMobileMenu = () => setMobileMenuOpen(false)

  return (
    <div className="kmm-v2">
      <div id="bar" ref={barRef} />
      <canvas id="snow" ref={snowRef} aria-hidden="true" />

      {/* Shared SVG symbols */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <symbol id="arrow" viewBox="0 0 24 24">
            <path
              d="M5 12h14M13 6l6 6-6 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </symbol>
          <symbol id="check" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" fill="currentColor" opacity=".15" />
            <path
              d="M7 12.5l3.2 3.2L17 8.8"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </symbol>
          <symbol id="holly" viewBox="0 0 32 32">
            <path d="M16 17C11 9 3 10 2 12c2 5 8 8 14 5z" fill="#19c37d" />
            <path d="M16 17c5-8 13-7 14-5-2 5-8 8-14 5z" fill="#0fa968" />
            <circle cx="16" cy="19" r="3.4" fill="#ff4f7b" />
            <circle cx="12" cy="21.5" r="2.8" fill="#e51c55" />
            <circle cx="20" cy="21.5" r="2.8" fill="#ff4f7b" />
          </symbol>
          <symbol id="flake" viewBox="0 0 24 24">
            <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
              <path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" />
            </g>
          </symbol>
          <symbol id="star5" viewBox="0 0 24 24">
            <path
              d="M12 2l2.9 6.3 6.8.7-5.1 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.3 9l6.8-.7z"
              fill="#ffc21a"
            />
          </symbol>
        </defs>
      </svg>

      {/* HEADER */}
      <header className="kmm-header">
        <div className="nav">
          <Link href="#home" className="brand" aria-label="Kiddies Media Ministry home">
            <span className="brand-logo-wrap">
              <Image
                src="/kmm-logo.png"
                alt="Kiddies Media Ministry"
                width={38}
                height={38}
                priority
                style={{ width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '100%' }}
              />
            </span>
            <svg className="hat" viewBox="0 0 40 34" aria-hidden="true">
              <path d="M5 28C6 12 16 3 30 5c-9 3-12 11-12 23z" fill="#e51c55" />
              <path d="M3 26h26a3 3 0 0 1 0 6H3a3 3 0 0 1 0-6z" fill="#fff" />
              <circle cx="32" cy="6" r="4" fill="#fff" />
            </svg>
            <div>
              <b>Kiddies Media Ministry</b>
              <small>GOVERNANCE &amp; POLICY</small>
            </div>
          </Link>

          <ul className={`menu${mobileMenuOpen ? ' open' : ''}`} id="menu">
            <li>
              <a className="t" href="#about" onClick={closeMobileMenu}>
                About
              </a>
            </li>
            <li>
              <button type="button" className="t" aria-haspopup="true">
                Agencies &amp; Ministries &#9662;
              </button>
              <div className="drop">
                <a href="#agencies" onClick={closeMobileMenu}>
                  <i style={{ '--c': 'var(--coral)' } as React.CSSProperties} />
                  LoveToons
                </a>
                <a href="#agencies" onClick={closeMobileMenu}>
                  <i style={{ '--c': 'var(--sun-deep)' } as React.CSSProperties} />
                  Publishing Agency
                </a>
                <a href="#agencies" onClick={closeMobileMenu}>
                  <i style={{ '--c': 'var(--blue)' } as React.CSSProperties} />
                  Digital Agency
                </a>
                <a href="#agencies" onClick={closeMobileMenu}>
                  <i style={{ '--c': '#19c37d' } as React.CSSProperties} />
                  Educational Agency
                </a>
              </div>
            </li>
            <li>
              <Link className="t" href="/onboarding" onClick={closeMobileMenu}>
                Onboard
              </Link>
            </li>
            <li className="gap">
              <Link className="btn sun sm" href={trainingPortalHref} onClick={closeMobileMenu}>
                Training Portal
              </Link>
            </li>
            <li>
              <Link className="btn line sm" href="/ip-portal" onClick={closeMobileMenu}>
                IP Portal
              </Link>
            </li>
          </ul>

          <button
            type="button"
            className="burger"
            id="burger"
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="lights" aria-hidden="true">
          <svg viewBox="0 0 1200 46" preserveAspectRatio="none">
            <path
              d="M0 6Q50 34 100 12T200 12T300 12T400 12T500 12T600 12T700 12T800 12T900 12T1000 12T1100 12T1200 8"
              fill="none"
              stroke="rgba(255,255,255,.22)"
              strokeWidth="1.5"
            />
            {[
              { x: 50, y: 22, c: '#ff4f7b' },
              { x: 150, y: 14, c: '#ffc21a' },
              { x: 250, y: 22, c: '#19c37d' },
              { x: 350, y: 14, c: '#8fd8ff' },
              { x: 450, y: 22, c: '#ff4f7b' },
              { x: 550, y: 14, c: '#ffc21a' },
              { x: 650, y: 22, c: '#19c37d' },
              { x: 750, y: 14, c: '#8fd8ff' },
              { x: 850, y: 22, c: '#ff4f7b' },
              { x: 950, y: 14, c: '#ffc21a' },
              { x: 1050, y: 22, c: '#19c37d' },
              { x: 1150, y: 14, c: '#8fd8ff' },
            ].map((b) => (
              <g className="bulb" key={b.x}>
                <circle cx={b.x} cy={b.y} r="5" fill={b.c} />
                <circle cx={b.x} cy={b.y} r="11" fill={b.c} opacity=".18" />
              </g>
            ))}
          </svg>
        </div>

        <div className="wrap hero-grid">
          <div>
            <span className="pillbadge rise" style={{ animationDelay: '.05s' }}>
              <b>Official</b>Children&apos;s media framework
            </span>
            <span className="xmas-pill rise" style={{ animationDelay: '.1s' }}>
              <svg>
                <use href="#holly" />
              </svg>
              Season&apos;s Greetings
            </span>

            <h2 className="hero-title rise" style={{ animationDelay: '.15s' }}>
              Guiding the standards.
              <span>Governing the future of children&apos;s media.</span>
            </h2>
            <p className="lead rise" style={{ animationDelay: '.3s' }}>
              Kiddies Media Ministry provides the governance, training, and resources to document and
              steward children&apos;s media content and intellectual property across Loveworld
              Kingdom.
            </p>

            <div className="cta rise" style={{ animationDelay: '.45s' }}>
              <Link className="btn sun" href={trainingPortalHref}>
                Access Training &amp; Tools{' '}
                <svg>
                  <use href="#arrow" />
                </svg>
              </Link>
              <Link className="btn line" href="/ip-portal">
                Launch IP Portal
              </Link>
            </div>

            <div className="greet rise" style={{ animationDelay: '.55s' }}>
              <svg>
                <use href="#star5" />
              </svg>
              <div>
                Merry Christmas &amp; a joyful New Year
                <small>
                  From all of us at Kiddies Media Ministry, thank you for stewarding our
                  children&apos;s media.
                </small>
              </div>
            </div>

            <div className="facts rise" style={{ animationDelay: '.6s' }}>
              <span>
                <svg>
                  <use href="#check" />
                </svg>
                One registry for every title, character and script
              </span>
              <span>
                <svg>
                  <use href="#check" />
                </svg>
                Ownership, consent and AI use on record
              </span>
              <span>
                <svg>
                  <use href="#check" />
                </svg>
                Reviewed, audited and monitored
              </span>
            </div>
          </div>

          <div className="hero-art rise" style={{ animationDelay: '.35s' }}>
            <svg
              className="arch"
              viewBox="0 0 480 580"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Illustration of a sunny arch with a rainbow, castle, paper plane and playful children"
            >
              <defs>
                <clipPath id="archclip">
                  <path d="M10 580V250a230 230 0 0 1 460 0v330z" />
                </clipPath>
                <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#4fc3ff" />
                  <stop offset=".65" stopColor="#bdeaff" />
                  <stop offset="1" stopColor="#eefaff" />
                </linearGradient>
                <radialGradient id="sunglow">
                  <stop offset="0" stopColor="#fff3b0" />
                  <stop offset=".5" stopColor="#ffd54a" />
                  <stop offset="1" stopColor="#ffc21a" />
                </radialGradient>
              </defs>
              <path
                d="M-6 580V245a246 246 0 0 1 492 0v335"
                stroke="#ffc21a"
                strokeWidth="5"
                strokeDasharray="2 12"
                strokeLinecap="round"
                opacity=".8"
                transform="translate(0 -6)"
              />
              <g clipPath="url(#archclip)">
                <rect width="480" height="580" fill="url(#sky)" />
                <circle cx="350" cy="170" r="110" fill="#fff" opacity=".28" />
                <circle cx="350" cy="170" r="62" fill="url(#sunglow)" />
                <g strokeWidth="15" strokeLinecap="round" fill="none">
                  <path d="M24 420a160 160 0 0 1 320 0" stroke="#ff4f7b" />
                  <path d="M44 420a140 140 0 0 1 280 0" stroke="#ff9f0a" />
                  <path d="M64 420a120 120 0 0 1 240 0" stroke="#ffd54a" />
                  <path d="M84 420a100 100 0 0 1 200 0" stroke="#19c37d" />
                  <path d="M104 420a80 80 0 0 1 160 0" stroke="#0a84d6" />
                </g>
                <g fill="#fff">
                  <ellipse cx="50" cy="425" rx="62" ry="30" />
                  <ellipse cx="108" cy="410" rx="44" ry="34" />
                  <ellipse cx="318" cy="425" rx="60" ry="30" />
                  <ellipse cx="270" cy="410" rx="42" ry="32" />
                  <ellipse cx="90" cy="130" rx="56" ry="22" opacity=".95" />
                  <ellipse cx="130" cy="118" rx="38" ry="26" opacity=".95" />
                </g>
                {/* castle */}
                <g transform="translate(300 330)">
                  <rect x="20" y="60" width="130" height="130" rx="8" fill="#fff" />
                  <rect x="0" y="30" width="44" height="160" rx="6" fill="#eef6ff" />
                  <rect x="126" y="30" width="44" height="160" rx="6" fill="#eef6ff" />
                  <path d="M-4 32l26-56 26 56z" fill="#0a84d6" />
                  <path d="M122 32l26-56 26 56z" fill="#ff4f7b" />
                  <path d="M68 190v-48a17 17 0 0 1 34 0v48z" fill="#0a1530" />
                  <rect x="14" y="70" width="16" height="26" rx="8" fill="#0a84d6" />
                  <rect x="140" y="70" width="16" height="26" rx="8" fill="#0a84d6" />
                  <path d="M85 8V-30" stroke="#0a1530" strokeWidth="3" />
                  <path d="M85-30l26 8-26 8z" fill="#ffc21a" />
                  <rect x="50" y="20" width="70" height="40" rx="6" fill="#fff" />
                  <path d="M45 22l40-44 40 44z" fill="#ffc21a" />
                </g>
                {/* hills */}
                <path
                  d="M-20 480c80-60 170-70 260-30s150 40 260-10V600H-20z"
                  fill="#27c88a"
                />
                <path
                  d="M-20 520c110-50 200-40 280 0s150 30 240-10V600H-20z"
                  fill="#12a874"
                />
                <path
                  d="M-20 560c120-30 220-20 300 6s140 10 220-12V600H-20z"
                  fill="#0a7f5a"
                />
                {/* flowers */}
                <g>
                  <circle cx="60" cy="500" r="6" fill="#ff4f7b" />
                  <circle cx="410" cy="520" r="6" fill="#ffc21a" />
                  <circle cx="440" cy="498" r="5" fill="#fff" />
                  <circle cx="30" cy="540" r="5" fill="#fff" />
                </g>
                {/* kids */}
                <g>
                  <circle cx="150" cy="492" r="34" fill="#ffd9b8" />
                  <path d="M114 488c2-34 70-34 72 0-16-14-56-14-72 0z" fill="#3b2314" />
                  <circle cx="138" cy="498" r="3.5" fill="#0a1530" />
                  <circle cx="162" cy="498" r="3.5" fill="#0a1530" />
                  <path
                    d="M140 512q10 10 20 0"
                    stroke="#0a1530"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <circle cx="128" cy="510" r="5" fill="#ffb199" opacity=".7" />
                  <circle cx="172" cy="510" r="5" fill="#ffb199" opacity=".7" />
                  <path d="M104 600c0-42 92-42 92 0z" fill="#ff4f7b" />
                </g>
                <g>
                  <circle cx="245" cy="520" r="31" fill="#8d5a3b" />
                  <circle cx="226" cy="494" r="15" fill="#1b1008" />
                  <circle cx="264" cy="494" r="15" fill="#1b1008" />
                  <circle cx="235" cy="524" r="3.5" fill="#fff" />
                  <circle cx="256" cy="524" r="3.5" fill="#fff" />
                  <path
                    d="M235 537q10 10 21 0"
                    stroke="#fff"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <path d="M200 600c0-38 90-38 90 0z" fill="#0a84d6" />
                </g>
                <g>
                  <circle cx="338" cy="535" r="27" fill="#ffd9b8" />
                  <path d="M311 532c0-30 54-30 54 0-14-9-40-9-54 0z" fill="#e5a62b" />
                  <circle cx="328" cy="540" r="3.2" fill="#0a1530" />
                  <circle cx="349" cy="540" r="3.2" fill="#0a1530" />
                  <path
                    d="M330 550q8 8 17 0"
                    stroke="#0a1530"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <path d="M296 600c0-30 84-30 84 0z" fill="#ffc21a" />
                </g>
                {/* balloon */}
                <g transform="translate(70 190)">
                  <ellipse cx="0" cy="0" rx="30" ry="36" fill="#ff4f7b" />
                  <path d="M-6 34l6 10 6-10z" fill="#e51c55" />
                  <path d="M0 44c-8 22 8 34 0 60" stroke="#0a1530" strokeWidth="2" fill="none" />
                  <path
                    d="M-14-14c3-8 10-12 16-12"
                    stroke="#fff"
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                    opacity=".6"
                  />
                </g>
              </g>
              {/* paper plane */}
              <g transform="translate(250 90) rotate(-12)">
                <path
                  d="M0 40L130-10 90 90 62 58z"
                  fill="#fff"
                  stroke="#0a1530"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <path
                  d="M0 40l62 18 28-76z"
                  fill="#d6f0ff"
                  stroke="#0a1530"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <path
                  d="M62 58l-6 28 22-22"
                  fill="#9fd8f7"
                  stroke="#0a1530"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
              </g>
              <g fill="#ffc21a">
                <path d="M440 60l7 17 18 2-14 12 5 18-16-10-16 10 5-18-14-12 18-2z" />
              </g>
              <g fill="#ff4f7b">
                <path d="M30 90l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" />
              </g>
              <circle cx="452" cy="290" r="8" fill="#8fd8ff" />
              <circle cx="20" cy="300" r="6" fill="#fff" />
            </svg>

            <div className="seal-spin" aria-hidden="true">
              <svg viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="98" fill="#ffc21a" />
                <defs>
                  <path
                    id="ringpath"
                    d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0"
                  />
                </defs>
                <g className="ring">
                  <text
                    fontFamily="Bricolage Grotesque,sans-serif"
                    fontWeight="700"
                    fontSize="15.5"
                    letterSpacing="2.9"
                    fill="#0a1530"
                  >
                    <textPath href="#ringpath">
                      OFFICIAL CHILDREN&apos;S MEDIA FRAMEWORK • LOVEWORLD KINGDOM •
                    </textPath>
                  </text>
                </g>
                <circle cx="100" cy="100" r="50" fill="#0a1530" />
                <path
                  d="M100 66l30 11v22c0 20-13 31-30 38-17-7-30-18-30-38V77z"
                  fill="#ffc21a"
                />
                <circle cx="100" cy="94" r="9" fill="#0a1530" />
                <path d="M84 122c2-13 8-17 16-17s14 4 16 17z" fill="#0a1530" />
              </svg>
            </div>

            <div className="card-reg rise" style={{ animationDelay: '.9s' }}>
              <div className="reg-top">
                <span className="reg-logo-wrap">
                  <Image
                    src="/kmm-logo.png"
                    alt="Kiddies Media Ministry"
                    width={32}
                    height={32}
                    style={{ width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '100%' }}
                  />
                </span>
                <div>
                  <b>Official children&apos;s IP registry</b>
                  <small>Kiddies Media Ministry</small>
                </div>
              </div>
              <div className="reg-row">
                <span className="tick">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12l5 5L19 7" />
                  </svg>
                </span>
                Legal clearance<em>Active</em>
              </div>
              <div className="reg-row">
                <span className="tick">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12l5 5L19 7" />
                  </svg>
                </span>
                Copyright status<em>Cleared</em>
              </div>
              <div className="reg-row">
                <span className="tick">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12l5 5L19 7" />
                  </svg>
                </span>
                Child safeguarding<em>Verified</em>
              </div>
            </div>
          </div>
        </div>

        <div className="strip">
          <div className="wrap">
            <p>Ministries &amp; departments</p>
            <ul>
              <li style={{ '--c': 'var(--coral)' } as React.CSSProperties}>
                LoveToons <small>Flagship</small>
              </li>
              <li style={{ '--c': 'var(--sun-deep)' } as React.CSSProperties}>
                Publishing Agency <small>Publishing</small>
              </li>
              <li style={{ '--c': 'var(--blue)' } as React.CSSProperties}>
                Digital Agency <small>Technology</small>
              </li>
              <li style={{ '--c': '#19c37d' } as React.CSSProperties}>
                Academy Agency <small>Governance</small>
              </li>
              <li style={{ '--c': '#a78bfa' } as React.CSSProperties}>
                Educational Agency <small>Education</small>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <main className="sheet">
        {/* ABOUT */}
        <section className="about" id="about">
          <div className="wrap about-grid">
            <div className="about-left">
              <p className="label">About Kiddies Media Ministry &amp; its role</p>
              <h2 className="h2">The framework that children&apos;s media works within</h2>
              <p className="lead">
                Kiddies Media Ministry provides the governance, policy, and standards framework for
                children&apos;s content across Loveworld Kingdom.
              </p>
              <p className="lead">
                The aim is simple: teams create and share content with clarity, spiritual fidelity,
                and confidence.
              </p>
            </div>
            <div>
              <div className="duo">
                <div className="panel does">
                  <h3>What Kiddies Media Ministry does</h3>
                  <p>
                    Guides, coordinates, and establishes the expectations, training materials,
                    practical tools, and supporting documents children&apos;s media initiatives
                    follow.
                  </p>
                  <svg
                    className="bg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1.5"
                  >
                    <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
                    <path d="M8.5 12l2.5 2.5 4.5-5" />
                  </svg>
                </div>
                <div className="panel not">
                  <h3>What Kiddies Media Ministry is not</h3>
                  <p>
                    A standalone studio that simply produces entertainment content without
                    institutional governance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MANDATE */}
        <section className="mandate" id="mandate">
          <div className="wrap">
            <div className="mandate-head">
              <div>
                <p className="label">
                  Our mandate
                  <span className="xmas-note">
                    <svg>
                      <use href="#holly" />
                    </svg>
                  </span>
                </p>
                <h2 className="h2 wide">Eight areas of responsibility</h2>
              </div>
              <p className="lead" style={{ maxWidth: '40ch', margin: 0 }}>
                From policy to compliance, these are the areas Kiddies Media Ministry covers.
              </p>
            </div>

            <div className="bento">
              <article className="tile sun t-cp t-big" onPointerMove={handleTilePointerMove}>
                <div className="ti">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="7" r="3.5" />
                    <path d="M5 21c0-5 3-8 7-8s7 3 7 8" />
                  </svg>
                </div>
                <svg className="art" viewBox="0 0 300 300" fill="none">
                  <circle cx="170" cy="130" r="120" fill="#fff" opacity=".25" />
                  <path
                    d="M170 30l80 30v70c0 55-35 85-80 100-45-15-80-45-80-100V60z"
                    fill="#0a1530"
                  />
                  <path
                    d="M170 50l62 23v57c0 42-27 66-62 78-35-12-62-36-62-78V73z"
                    fill="#fff"
                  />
                  <circle cx="170" cy="115" r="22" fill="#ff4f7b" />
                  <path d="M130 175c4-22 18-32 40-32s36 10 40 32z" fill="#ff4f7b" />
                  <path
                    d="M60 40l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z"
                    fill="#0a1530"
                    opacity=".6"
                  />
                </svg>
                <h3>Child protection &amp; safety</h3>
                <p>
                  Promote age-appropriate content, safeguarding principles, responsible
                  representation of children, privacy, and ethical media practices.
                </p>
              </article>

              <article className="tile blue" onPointerMove={handleTilePointerMove}>
                <div className="ti">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3v18M5 21h14M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z" />
                  </svg>
                </div>
                <h3>Governance and policy</h3>
                <p>
                  Establish and maintain policies, governance frameworks, and operating guidelines
                  for children&apos;s content.
                </p>
              </article>

              <article className="tile coral t-cs t-big" onPointerMove={handleTilePointerMove}>
                <div className="ti">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
                    <path d="M8.5 12l2.5 2.5 4.5-5" />
                  </svg>
                </div>
                <svg className="art" viewBox="0 0 170 170" fill="none">
                  <circle cx="85" cy="85" r="78" fill="#fff" opacity=".18" />
                  <circle cx="85" cy="85" r="52" fill="#fff" opacity=".28" />
                  <path
                    d="M58 88l20 20 38-44"
                    stroke="#fff"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <h3>Content standards</h3>
                <p>
                  Define and communicate expectations for content quality, suitability, consistency,
                  and alignment with ministry values.
                </p>
              </article>

              <article className="tile white" onPointerMove={handleTilePointerMove}>
                <div className="ti">
                  <svg viewBox="0 0 24 24">
                    <rect x="6" y="6" width="12" height="12" rx="2" />
                    <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
                  </svg>
                </div>
                <h3>AI &amp; digital media</h3>
                <p>
                  Guide the responsible use of AI-generated content, digital tools, emerging
                  technologies, and related creative workflows.
                </p>
              </article>

              <article className="tile white" onPointerMove={handleTilePointerMove}>
                <div className="ti">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 4h13a1 1 0 0 1 1 1v15H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1z" />
                    <path d="M4 18a2 2 0 0 1 2-2h13" />
                  </svg>
                </div>
                <h3>Training &amp; tools</h3>
                <p>
                  Institutional training materials, interactive compliance tools, and qualification
                  for producers, safeguarding auditors, and broadcast reviewers.
                </p>
              </article>

              <article className="tile sky" onPointerMove={handleTilePointerMove}>
                <div className="ti">
                  <svg viewBox="0 0 24 24">
                    <circle cx="9" cy="8" r="3.5" />
                    <path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6" />
                    <circle cx="17" cy="9" r="2.5" />
                    <path d="M17 14c3 0 4.5 2 4.5 5" />
                  </svg>
                </div>
                <h3>Collaboration</h3>
                <p>
                  Facilitate structured collaboration, accountability, and alignment among
                  children&apos;s media teams and initiatives.
                </p>
              </article>

              <article className="tile navy" onPointerMove={handleTilePointerMove}>
                <div className="ti">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M15 9.5a3.5 3.5 0 1 0 0 5" />
                  </svg>
                </div>
                <h3>IP &amp; copyright</h3>
                <p>
                  Guidance on ownership, copyright compliance, permissions, licensing, and
                  appropriate use of creative assets.
                </p>
              </article>

              <article className="tile white" onPointerMove={handleTilePointerMove}>
                <div className="ti">
                  <svg viewBox="0 0 24 24">
                    <path d="M21 12a9 9 0 1 1-4-7.5" />
                    <path d="M8 12l3 3 9-9" />
                  </svg>
                </div>
                <h3>Monitoring &amp; review</h3>
                <p>
                  Support the implementation, review, and continuous improvement of established
                  policies and standards.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* IP PORTAL */}
        <section className="portal" id="portal">
          <div className="wrap">
            <p className="label">Inside the IP Portal</p>
            <h2 className="h2 wide">One record for every children&apos;s media asset</h2>
            <p className="lead">
              The portal supports ten functions, from the first registration of a title to a
              Nation-wide view of what we own and where it is exposed. Select a function to see
              where it appears on an asset record.
            </p>
            <div className="portal-grid">
              <div className="fnlist" id="fnlist">
                {PORTAL_FUNCTIONS.map((fn) => {
                  const isOpen = activeFn === fn.id
                  return (
                    <button
                      type="button"
                      key={fn.id}
                      className={`fn${isOpen ? ' open' : ''}`}
                      data-fn={fn.id}
                      aria-expanded={isOpen}
                      onClick={() => setActiveFn(isOpen ? null : fn.id)}
                    >
                      <b>
                        <i />
                        {fn.title}
                      </b>
                      <span>
                        <em>{fn.desc}</em>
                      </span>
                    </button>
                  )
                })}
              </div>

              <aside className="record" aria-label="Sample asset record">
                <div className="rec-top">
                  <span className="rec-logo-wrap">
                    <Image
                      src="/kmm-logo.png"
                      alt="Kiddies Media Ministry"
                      width={34}
                      height={34}
                      style={{ width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '100%' }}
                    />
                  </span>
                  <div>
                    <b>Sample asset record</b>
                    <small>Illustrative data</small>
                  </div>
                  <em>In review</em>
                </div>
                <ul className="rec-rows">
                  {PORTAL_FUNCTIONS.map((fn) => (
                    <li
                      key={fn.id}
                      data-fn={fn.id}
                      className={activeFn === fn.id ? 'hit' : undefined}
                    >
                      <small>{fn.label}</small>
                      <span>{fn.value}</span>
                    </li>
                  ))}
                </ul>
                <p className="rec-note">
                  Every field above is captured once and reused across review, alerts, and
                  reporting.
                </p>
              </aside>
            </div>
          </div>
        </section>

        {/* AGENCIES */}
        <section className="agencies" id="agencies">
          <div className="wrap">
            <p className="label">Operational directorate &amp; ministries</p>
            <h2 className="h2 wide">Agencies &amp; onboarded departments powering children&apos;s media</h2>
            <p className="lead">
              Kiddies Media Ministry operates across specialized agencies and onboarded ministry
              departments governing creative animation, literature, interactive technology,
              institutional accreditation, and foundational schooling.
            </p>

            <div className="lt">
              <div className="lt-copy">
                <span className="chipx">LoveToons agency</span>
                <h3>LoveToons, on your phone and on the web</h3>
                <p>
                  Discover inspirational, character-building children&apos;s animated media, Bible
                  stories, and interactive adventures. Explore broadcast series, animated episodes,
                  published comics, and interactive learning media.
                </p>
                <div className="lt-split">
                  <div>
                    <h4>LoveToons Mobile App</h4>
                    <div className="btns">
                      <a
                        className="btn white sm"
                        href="https://apps.apple.com/us/app/lovetoons-tv/id1665457245"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        App Store (iOS)
                      </a>
                      <button
                        type="button"
                        onClick={() => setIsApkModalOpen(true)}
                        className="btn frost sm"
                      >
                        Download APK (Android)
                      </button>
                    </div>
                  </div>
                  <div>
                    <h4>LoveToons Website</h4>
                    <div className="btns">
                      <a
                        className="btn sun sm"
                        href="https://lovetoons.org"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Visit lovetoons.org{' '}
                        <svg>
                          <use href="#arrow" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lt-art" aria-hidden="true">
                <svg viewBox="0 0 440 440" fill="none" preserveAspectRatio="xMidYMid slice">
                  <rect x="60" y="70" width="330" height="220" rx="22" fill="#fff" opacity=".95" />
                  <rect x="60" y="70" width="330" height="40" rx="22" fill="#e6f3ff" />
                  <circle cx="86" cy="90" r="6" fill="#ff4f7b" />
                  <circle cx="106" cy="90" r="6" fill="#ffc21a" />
                  <circle cx="126" cy="90" r="6" fill="#19c37d" />
                  <rect x="84" y="128" width="180" height="104" rx="14" fill="#0a84d6" />
                  <circle cx="174" cy="180" r="26" fill="#fff" opacity=".9" />
                  <path d="M168 168l22 12-22 12z" fill="#0a84d6" />
                  <rect x="280" y="128" width="86" height="46" rx="12" fill="#ffc21a" />
                  <rect x="280" y="186" width="86" height="46" rx="12" fill="#ff4f7b" />
                  <rect x="84" y="244" width="120" height="10" rx="5" fill="#cfe3f7" />
                  <rect x="84" y="262" width="80" height="10" rx="5" fill="#e3eefa" />
                  <g transform="translate(250 160) rotate(6)">
                    <rect width="150" height="270" rx="30" fill="#0a1530" />
                    <rect x="8" y="8" width="134" height="254" rx="24" fill="#fff" />
                    <rect x="52" y="14" width="46" height="10" rx="5" fill="#0a1530" />
                    <rect x="20" y="44" width="110" height="80" rx="16" fill="url(#ph)" />
                    <defs>
                      <linearGradient id="ph" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#ffc21a" />
                        <stop offset="1" stopColor="#ff4f7b" />
                      </linearGradient>
                    </defs>
                    <circle cx="75" cy="84" r="20" fill="#fff" />
                    <path d="M69 75l17 9-17 9z" fill="#ff4f7b" />
                    <rect x="20" y="138" width="50" height="50" rx="14" fill="#d6f0ff" />
                    <rect x="80" y="138" width="50" height="50" rx="14" fill="#fff0c2" />
                    <rect x="20" y="200" width="110" height="10" rx="5" fill="#e3eefa" />
                    <rect x="20" y="220" width="70" height="10" rx="5" fill="#eef3fa" />
                  </g>
                  <g fill="#ffc21a">
                    <path d="M380 40l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z" />
                  </g>
                  <circle cx="40" cy="360" r="10" fill="#8fd8ff" />
                  <circle cx="410" cy="400" r="7" fill="#ff4f7b" />
                </svg>
              </div>
            </div>

            <div className="rows">
              <div className="row">
                <h3>
                  <i style={{ '--c': 'var(--sun-deep)' } as React.CSSProperties} />
                  Publishing Agency
                </h3>
                <p>
                  Comics, devotional books, storybooks, illustrated print, audio books, and
                  foundational curriculum for children.
                </p>
                <Link href="/ip-portal">
                  View publishing catalog{' '}
                  <svg>
                    <use href="#arrow" />
                  </svg>
                </Link>
              </div>
              <div className="row">
                <h3>
                  <i style={{ '--c': 'var(--blue)' } as React.CSSProperties} />
                  Digital Agency
                </h3>
                <p>
                  Interactive games, educational mobile apps, AR/VR experiences, web applications,
                  and kid-safe digital architectures.
                </p>
                <Link href="/ip-portal">
                  Explore digital assets{' '}
                  <svg>
                    <use href="#arrow" />
                  </svg>
                </Link>
              </div>
              <div className="row">
                <h3>
                  <i style={{ '--c': '#19c37d' } as React.CSSProperties} />
                  Educational Agency
                </h3>
                <p>
                  School outreach packages, Sunday school learning aids, teacher training resources,
                  and moral education frameworks.
                </p>
                <Link href="/auth">
                  Access educational tools{' '}
                  <svg>
                    <use href="#arrow" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* TRAINING */}
        <section className="training" id="training">
          <div className="wrap">
            <div className="tr">
              <span className="chipx">Institutional training &amp; resources</span>
              <h2>Training materials, practical tools &amp; supporting documents</h2>
              <p className="lead">
                The training portal equips ministry departments, animation studios, and creative
                teams with the knowledge, interactive utilities, and official templates needed to
                uphold zero-defect standards for children&apos;s media.
              </p>
              <div className="cta">
                <Link className="btn sun" href={trainingPortalHref}>
                  Launch Training Portal{' '}
                  <svg>
                    <use href="#arrow" />
                  </svg>
                </Link>
              </div>
              <Link className="signin" href="/auth">
                Officer sign in
              </Link>

              <div className="tabs-wrap">
                <div
                  className="tablist"
                  role="tablist"
                  aria-label="Training resources"
                  onKeyDown={handleTabKeyDown}
                >
                  <button
                    type="button"
                    ref={(el) => {
                      tabRefs.current[0] = el
                    }}
                    className="tabbtn"
                    role="tab"
                    id="t1"
                    aria-selected={activeTab === 'materials'}
                    aria-controls="p1"
                    tabIndex={activeTab === 'materials' ? 0 : -1}
                    onClick={() => setActiveTab('materials')}
                  >
                    <span className="tb-ic" style={{ '--bg': '#d6f0ff' } as React.CSSProperties}>
                      📚
                    </span>
                    <span>
                      <b>Training materials</b>
                      <small>Curriculum &amp; modules</small>
                    </span>
                  </button>
                  <button
                    type="button"
                    ref={(el) => {
                      tabRefs.current[1] = el
                    }}
                    className="tabbtn"
                    role="tab"
                    id="t2"
                    aria-selected={activeTab === 'tools'}
                    aria-controls="p2"
                    tabIndex={activeTab === 'tools' ? 0 : -1}
                    onClick={() => setActiveTab('tools')}
                  >
                    <span className="tb-ic" style={{ '--bg': '#fff0c2' } as React.CSSProperties}>
                      🛠️
                    </span>
                    <span>
                      <b>Practical tools</b>
                      <small>Interactive utilities</small>
                    </span>
                  </button>
                  <button
                    type="button"
                    ref={(el) => {
                      tabRefs.current[2] = el
                    }}
                    className="tabbtn"
                    role="tab"
                    id="t3"
                    aria-selected={activeTab === 'documents'}
                    aria-controls="p3"
                    tabIndex={activeTab === 'documents' ? 0 : -1}
                    onClick={() => setActiveTab('documents')}
                  >
                    <span className="tb-ic" style={{ '--bg': '#ffe0e8' } as React.CSSProperties}>
                      📋
                    </span>
                    <span>
                      <b>Supporting documents</b>
                      <small>Charters &amp; templates</small>
                    </span>
                  </button>
                </div>

                <div>
                  <div
                    className="tabpanel"
                    role="tabpanel"
                    id="p1"
                    aria-labelledby="t1"
                    hidden={activeTab !== 'materials'}
                  >
                    <h3>Training materials</h3>
                    <p>
                      Comprehensive learning modules covering Child Safeguarding in Media, Broadcast
                      &amp; Visual Excellence, Scriptural Fidelity, and Intellectual Property
                      Clearance.
                    </p>
                    <ul className="checklist" style={{ '--c': 'var(--blue)' } as React.CSSProperties}>
                      <li>
                        <svg>
                          <use href="#check" />
                        </svg>
                        8 core masterclasses &amp; curriculum outlines
                      </li>
                      <li>
                        <svg>
                          <use href="#check" />
                        </svg>
                        Biblical anchors &amp; statutory citations
                      </li>
                      <li>
                        <svg>
                          <use href="#check" />
                        </svg>
                        Lesson takeaways &amp; production checkpoints
                      </li>
                    </ul>
                    <Link
                      className="btn night sm"
                      href={hasTrainingAuth ? '/training-portal?tab=materials' : '/auth'}
                    >
                      Explore training materials{' '}
                      <svg>
                        <use href="#arrow" />
                      </svg>
                    </Link>
                  </div>

                  <div
                    className="tabpanel"
                    role="tabpanel"
                    id="p2"
                    aria-labelledby="t2"
                    hidden={activeTab !== 'tools'}
                  >
                    <h3>Practical tools</h3>
                    <p>
                      Interactive utilities for everyday production verification, safeguarding
                      audits, and content age-rating assessments. Try a quick preview of the audit
                      tool.
                    </p>
                    <div className="audit">
                      <div id="auditList">
                        {AUDIT_ITEMS.map((item, idx) => (
                          <label key={item}>
                            <input
                              type="checkbox"
                              checked={auditChecks[idx]}
                              onChange={() => handleToggleAudit(idx)}
                            />
                            {item}
                          </label>
                        ))}
                      </div>
                      <div>
                        <div
                          className="ring"
                          id="ring"
                          role="img"
                          aria-label="Audit score"
                          style={
                            {
                              '--p': auditPercent,
                              '--rc': auditColor,
                            } as React.CSSProperties
                          }
                        >
                          <div>
                            <span>
                              <b id="score">{auditPercent}%</b>
                              <small id="verdict">{auditVerdict}</small>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="audit-note">
                      Preview only. The full toolkit also has an age-rating and sensitivity
                      calculator and a 5-point IP clearance and licensing verifier.
                    </p>
                    <Link
                      className="btn night sm"
                      href={hasTrainingAuth ? '/training-portal?tab=tools' : '/auth'}
                      style={{ marginTop: 16 }}
                    >
                      Launch practical tools{' '}
                      <svg>
                        <use href="#arrow" />
                      </svg>
                    </Link>
                  </div>

                  <div
                    className="tabpanel"
                    role="tabpanel"
                    id="p3"
                    aria-labelledby="t3"
                    hidden={activeTab !== 'documents'}
                  >
                    <h3>Helpful supporting documents</h3>
                    <p>
                      Official gazetted charters, policy covenants, talent release deeds, and
                      compliance templates ready for immediate reading and download.
                    </p>
                    <div className="dl">
                      <Link href={hasTrainingAuth ? '/training-portal?tab=documents' : '/auth'}>
                        Official Child Safeguarding Policy Manual <span>Read</span>
                      </Link>
                      <Link href={hasTrainingAuth ? '/training-portal?tab=documents' : '/auth'}>
                        Minor Talent &amp; Voice Contributor Release Deeds <span>Read</span>
                      </Link>
                      <Link href={hasTrainingAuth ? '/training-portal?tab=documents' : '/auth'}>
                        COPPA Digital Safety &amp; Broadcast Standards <span>Read</span>
                      </Link>
                    </div>
                    <Link
                      className="btn night sm"
                      href={hasTrainingAuth ? '/training-portal?tab=documents' : '/auth'}
                    >
                      View supporting documents{' '}
                      <svg>
                        <use href="#arrow" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* UPDATES */}
        <section className="updates" id="updates">
          <div className="wrap">
            <p className="label">Latest updates</p>
            <h2 className="h2 wide">Policy updates, announcements and new guidelines</h2>
            <div className="ulist">
              <article className="u">
                <div className="tag">
                  <b>Policy updates</b>
                  <small>Institutional circular</small>
                </div>
                <h3>How policy updates will be announced</h3>
                <p>
                  Approved policy updates and revisions will appear here with a date, a category,
                  and direct links to gazetted documentation.
                </p>
              </article>
              <article className="u">
                <div className="tag">
                  <b>Training</b>
                  <small>Academy session</small>
                </div>
                <h3>Training announcements</h3>
                <p>
                  Public training cohorts and quarterly board seminars will be published here.
                  Video modules and transcripts reside inside the Training Portal.
                </p>
              </article>
              <article className="u">
                <div className="tag">
                  <b>Guidelines</b>
                  <small>Pre-release standard</small>
                </div>
                <h3>New guidelines and resources</h3>
                <p>
                  When new guidelines on AI generation, child privacy, or character licensing are
                  approved, they will be introduced here.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ONBOARD */}
        <section className="onboard" id="onboard">
          <div className="wrap">
            <div className="ob">
              <div style={{ position: 'relative' }}>
                <span className="chipx">Official ministry waitlist &amp; verification</span>
                <h2>Onboard your ministry or department</h2>
                <p>
                  Whether you represent a Church Zone, Children&apos;s Ministry department, or media
                  production unit, onboarding gives you dedicated IP Portal credentials to register
                  your productions and keep rights, consents, and approvals on one record. Our
                  secretariat verifies governance mandates, chain-of-title records, and child safety
                  compliance.
                </p>
                <div className="checks">
                  <span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12l5 5L19 7" />
                    </svg>
                    IP governance &amp; deeds
                  </span>
                  <span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12l5 5L19 7" />
                    </svg>
                    Asset cataloguing
                  </span>
                  <span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12l5 5L19 7" />
                    </svg>
                    Dedicated portal access
                  </span>
                </div>
              </div>
              <div className="ob-side" style={{ position: 'relative' }}>
                <svg className="key" viewBox="0 0 200 160" fill="none">
                  <circle cx="100" cy="80" r="70" fill="#fff" opacity=".35" />
                  <circle cx="70" cy="80" r="30" fill="#0a1530" />
                  <circle cx="70" cy="80" r="12" fill="#ffc21a" />
                  <rect x="95" y="72" width="80" height="16" rx="8" fill="#0a1530" />
                  <rect x="140" y="88" width="12" height="22" rx="4" fill="#0a1530" />
                  <rect x="160" y="88" width="12" height="16" rx="4" fill="#0a1530" />
                </svg>
                <Link className="btn night" href="/onboarding">
                  Begin onboarding{' '}
                  <svg>
                    <use href="#arrow" />
                  </svg>
                </Link>
                <small>Simple 2-minute registration · Verified by Secretariat</small>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section className="contact" id="contact">
          <div className="wrap">
            <p className="label">Contact</p>
            <h2 className="h2 wide">Institutional enquiries</h2>
            <div className="ctabs" id="ctabs" role="group" aria-label="Enquiry type">
              {ENQUIRY_TYPES.map((type) => (
                <button
                  type="button"
                  key={type}
                  className="ctab"
                  aria-pressed={activeEnquiry === type}
                  onClick={() => setActiveEnquiry(type)}
                >
                  {type}
                </button>
              ))}
            </div>
            <div className="cgrid">
              <div>
                <small>Email</small>
                <p id="email">governance@kiddiesmediaministry.org</p>
                <div className="acts">
                  <a
                    className="btn night sm"
                    id="mailbtn"
                    href={`mailto:governance@kiddiesmediaministry.org?subject=${encodeURIComponent(activeEnquiry)}`}
                  >
                    Write to us
                  </a>
                  <button type="button" className="mini" id="copy" onClick={handleCopyEmail}>
                    {copiedEmail ? 'Copied' : 'Copy email'}
                  </button>
                </div>
                <p className="route" id="route" aria-live="polite">
                  Subject: {activeEnquiry}
                </p>
              </div>
              <div>
                <small>Directorate</small>
                <p>Kiddies Media Ministry Legal &amp; Broadcast Directorate</p>
              </div>
              <div>
                <small>Network hub</small>
                <p>Loveworld Nation Headquarters</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="kmm-footer">
        <div className="wrap">
          <div className="fgrid">
            <div className="fbrand">
              <div className="fbrand-logo">
                <Image
                  src="/kmm-logo.png"
                  alt="Kiddies Media Ministry"
                  width={76}
                  height={76}
                  style={{ width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '100%' }}
                />
              </div>
              <p>
                Governance, policy, standards and digital transformation for children&apos;s media
                across Loveworld Kingdom.
              </p>
            </div>
            <div>
              <h4>Explore</h4>
              <ul>
                <li>
                  <a href="#about">About Kiddies Media Ministry &amp; its role</a>
                </li>
                <li>
                  <a href="#mandate">Mandate &amp; responsibilities</a>
                </li>
                <li>
                  <a href="#portal">What the IP Portal does</a>
                </li>
                <li>
                  <a href="#training">Training portal, tools &amp; docs</a>
                </li>
                <li>
                  <a href="#updates">Resources &amp; updates</a>
                </li>
              </ul>
            </div>
            <div>
              <h4>Platforms</h4>
              <ul>
                <li>
                  <Link className="hl" href="/ip-portal">
                    Launch IP Portal
                  </Link>
                </li>
                <li>
                  <Link href="/onboarding">Ministry onboarding (waitlist)</Link>
                </li>
                <li>
                  <a href="#agencies">Agencies &amp; directory</a>
                </li>
                <li>
                  <a href="https://lovetoons.org" target="_blank" rel="noopener noreferrer">
                    LoveToons (lovetoons.org) ↗
                  </a>
                </li>
                <li>
                  <a href="#agencies">LoveToons mobile app (iOS / APK)</a>
                </li>
                <li>
                  <a href="#contact">Contact Directorate</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="fgreet" aria-label="Season's greetings">
            <svg>
              <use href="#flake" />
            </svg>
            Merry Christmas &amp; Happy New Year 2027
            <svg>
              <use href="#flake" />
            </svg>
          </div>
          <div className="copy">
            <span>© 2026 Kiddies Media Ministry. All rights reserved.</span>
            <span>Loveworld Kingdom</span>
          </div>
        </div>
        <div className="mega" aria-hidden="true">
          Kiddies Media
        </div>
      </footer>

      <ApkDownloadModal isOpen={isApkModalOpen} onClose={() => setIsApkModalOpen(false)} />
    </div>
  )
}
