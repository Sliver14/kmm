'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import '@/app/landing-v2.css'

interface KmmPageShellProps {
  badge?: string
  badgeTag?: string
  title: React.ReactNode
  subtitle?: string
  activeNav?: 'auth' | 'signin' | 'onboarding' | 'about'
  children: React.ReactNode
  showSnow?: boolean
}

export function KmmPageShell({
  badge = "Official Children's Media Framework",
  badgeTag = 'KMM',
  title,
  subtitle,
  activeNav,
  children,
  showSnow = true,
}: KmmPageShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [hasTrainingAuth, setHasTrainingAuth] = useState(false)
  const snowRef = useRef<HTMLCanvasElement | null>(null)

  const trainingPortalHref = hasTrainingAuth ? '/training-portal' : '/auth'

  useEffect(() => {
    const html = document.documentElement
    html.classList.remove('dark')
    html.classList.add('light')
    html.style.colorScheme = 'light'

    try {
      setHasTrainingAuth(Boolean(localStorage.getItem('kmm_training_user')))
    } catch {
      setHasTrainingAuth(false)
    }
  }, [])

  useEffect(() => {
    if (!showSnow) return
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
      v: Math.random() * 0.55 + 0.25,
      d: Math.random() * Math.PI * 2,
      s: Math.random() * 0.55 + 0.2,
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const target = Math.round(Math.min(48, width / 26))
      while (flakes.length < target) flakes.push(makeFlake(true))
      flakes.length = target
    }

    const tick = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = 'rgba(255,255,255,.7)'
      for (let i = 0; i < flakes.length; i++) {
        const p = flakes[i]
        p.y += p.v
        p.d += 0.012
        p.x += Math.sin(p.d) * p.s
        if (p.y > height + 8) flakes[i] = makeFlake(false)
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
  }, [showSnow])

  const closeMenu = () => setMobileMenuOpen(false)

  return (
    <div className="kmm-v2 min-h-screen flex flex-col">
      {showSnow && <canvas id="snow" ref={snowRef} aria-hidden="true" />}

      {/* Header */}
      <header className="kmm-header">
        <div className="nav">
          <Link href="/" className="brand" aria-label="Kiddies Media Ministry home">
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
              <Link className="t" href="/#about" onClick={closeMenu}>
                About
              </Link>
            </li>
            <li>
              <Link className="t" href="/#agencies" onClick={closeMenu}>
                Agencies
              </Link>
            </li>
            <li>
              <Link
                className="t"
                href="/onboarding"
                onClick={closeMenu}
                style={activeNav === 'onboarding' ? { color: 'var(--sun)' } : undefined}
              >
                Onboard
              </Link>
            </li>
            <li className="gap">
              <Link
                className="btn sun sm"
                href={trainingPortalHref}
                onClick={closeMenu}
              >
                Training Portal
              </Link>
            </li>
            <li>
              <Link
                className="btn line sm"
                href="/ip-portal"
                onClick={closeMenu}
              >
                IP Portal
              </Link>
            </li>
          </ul>

          <button
            type="button"
            className="burger"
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

      {/* Dark Navy Sub-Hero */}
      <section className="sub-hero">
        <div className="lights" aria-hidden="true">
          <svg viewBox="0 0 1200 46" preserveAspectRatio="none">
            <path
              d="M0 6Q50 34 100 12T200 12T300 12T400 12T500 12T600 12T700 12T800 12T900 12T1000 12T1100 12T1200 8"
              fill="none"
              stroke="rgba(255,255,255,.18)"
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
                <circle cx={b.x} cy={b.y} r="4.5" fill={b.c} />
                <circle cx={b.x} cy={b.y} r="10" fill={b.c} opacity=".16" />
              </g>
            ))}
          </svg>
        </div>

        <div className="wrap">
          <span className="pillbadge">
            <b>{badgeTag}</b>
            {badge}
          </span>
          <h1>{title}</h1>
          {subtitle && <p className="lead">{subtitle}</p>}
        </div>
      </section>

      {/* Light Rounded Sheet */}
      <main className="sub-sheet flex-1">
        <div className="wrap">{children}</div>
      </main>

      {/* Footer */}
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
                  <Link href="/#about">About Kiddies Media Ministry &amp; its role</Link>
                </li>
                <li>
                  <Link href="/#mandate">Mandate &amp; responsibilities</Link>
                </li>
                <li>
                  <Link href="/#portal">What the IP Portal does</Link>
                </li>
                <li>
                  <Link href="/#training">Training portal, tools &amp; docs</Link>
                </li>
                <li>
                  <Link href="/#updates">Resources &amp; updates</Link>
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
                  <Link href="/auth">Training Portal sign in</Link>
                </li>
                <li>
                  <Link href="/signin">IP Portal officer sign in</Link>
                </li>
                <li>
                  <a href="https://lovetoons.org" target="_blank" rel="noopener noreferrer">
                    LoveToons (lovetoons.org) ↗
                  </a>
                </li>
              </ul>
            </div>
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
    </div>
  )
}
