'use client'

import React, { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { useLovetoonsData } from '@/lib/store/DataContext'
import {
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LogIn,
  Building2,
} from 'lucide-react'
import { KmmPageShell } from '@/components/KmmPageShell'

function SignInContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const returnTab = searchParams?.get('tab') || 'dashboard'
  const returnAsset = searchParams?.get('asset')

  const { isAuthenticated, isInitialized, login } = useLovetoonsData()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // If already authenticated and initialized, redirect to dashboard or return target
  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      const destination = returnAsset
        ? `/assets?asset=${returnAsset}`
        : returnTab && returnTab !== 'signin' && returnTab !== 'login'
          ? `/${returnTab}`
          : '/dashboard'
      router.replace(destination)
    }
  }, [isInitialized, isAuthenticated, returnTab, returnAsset, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    if (!email.trim()) {
      setErrorMessage('Please enter your email address.')
      return
    }

    if (!password) {
      setErrorMessage('Please enter your password.')
      return
    }

    setIsLoading(true)

    try {
      const success = await login(email, password)
      if (success) {
        const destination = returnAsset
          ? `/assets?asset=${returnAsset}`
          : returnTab && returnTab !== 'signin' && returnTab !== 'login'
            ? `/${returnTab}`
            : '/dashboard'
        router.replace(destination)
      } else {
        setErrorMessage('Invalid credentials. Please verify your email and password.')
        setIsLoading(false)
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Authentication error. Please check your credentials.')
      setIsLoading(false)
    }
  }

  return (
    <KmmPageShell
      badgeTag="IP Portal"
      badge="Intellectual Asset Governance System"
      title={
        <>
          IP Portal <span>Officer Sign In</span>
        </>
      }
      subtitle="Sign in with your ministry credentials to register productions, verify rights, and manage governance approvals."
      activeNav="signin"
    >
      <div className="sub-grid auth-grid">
        {/* Left Navy Context Panel */}
        <aside className="kmm-card-dark space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white p-1.5 flex items-center justify-center shrink-0">
              <Image
                src="/kmm-logo.png"
                alt="Kiddies Media Ministry"
                width={40}
                height={40}
                style={{ width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '100%' }}
              />
            </div>
            <div>
              <div
                className="text-lg font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--display)' }}
              >
                Kiddies Media Ministry
              </div>
              <div className="text-xs font-semibold text-[#ffc21a] uppercase tracking-wider">
                Intellectual Asset Registry
              </div>
            </div>
          </div>

          <p className="text-sm text-[#c7d5f7] leading-relaxed">
            One registry for every title, character, script, and audio-visual production across
            Loveworld Kingdom — with ownership, consent, and AI-use declarations on record.
          </p>

          <div className="space-y-3 text-sm text-[#e4ecff] font-medium pt-1">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-4 text-[#19c37d] shrink-0" />
              <span>125+ Registered Ministry Assets</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-4 text-[#19c37d] shrink-0" />
              <span>Worldwide Rights &amp; Clearance Governance</span>
            </div>
            <div className="flex items-center gap-3">
              <Building2 className="size-4 text-[#8fd8ff] shrink-0" />
              <span>Multi-Agency Operational Oversight</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="size-4 text-[#ffc21a] shrink-0" />
              <span>Child Safeguarding &amp; Audit Trail</span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#b9c8ee]">
            <span>New ministry or production unit?</span>
            <Link href="/onboarding" className="text-[#ffc21a] font-bold hover:underline">
              Begin Onboarding →
            </Link>
          </div>
        </aside>

        {/* Right Form Card */}
        <section className="kmm-card">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2
                className="text-2xl font-bold text-[#0a1530] tracking-tight"
                style={{ fontFamily: 'var(--display)' }}
              >
                Sign In
              </h2>
              <p className="mt-1 text-sm text-[#55648a]">
                Enter your officer credentials to access the IP Portal.
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-[#d6f0ff] text-[#005ea8] flex items-center justify-center shrink-0">
              <LogIn className="size-5" />
            </div>
          </div>

          {errorMessage && (
            <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700">
              <AlertCircle className="size-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="kmm-label" htmlFor="signin-email">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                <input
                  id="signin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@kiddiesmedia.org"
                  className="kmm-input kmm-input-icon"
                />
              </div>
            </div>

            <div>
              <label className="kmm-label" htmlFor="signin-password">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••••••"
                  className="kmm-input kmm-input-icon pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-[#55648a] font-medium">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-[#0a84d6] focus:ring-[#0a84d6] size-4"
                />
                <span>Remember this device</span>
              </label>
              <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                KMM Cloud Auth
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn night w-full justify-center mt-2 disabled:opacity-70"
            >
              {isLoading ? (
                <div className="size-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <>
                  <span>Sign In to Portal</span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500">
            <Link href="/" className="inline-flex items-center gap-1.5 hover:text-[#0a84d6]">
              <ArrowLeft className="size-3.5" />
              <span>KMM Website</span>
            </Link>
            <Link href="/auth" className="hover:text-[#0a84d6]">
              Training Portal Sign In →
            </Link>
          </div>
        </section>
      </div>
    </KmmPageShell>
  )
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0a1530] flex items-center justify-center font-bold text-white text-sm">
          Loading Sign In...
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  )
}
