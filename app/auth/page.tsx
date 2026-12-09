'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  Lock,
  Mail,
  User,
  Building2,
  Briefcase,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  BookOpen,
  FileCheck2,
} from 'lucide-react'
import { KmmPageShell } from '@/components/KmmPageShell'

export interface TrainingUser {
  id: string
  name: string
  email: string
  agency: string
  role: string
  roleLabel?: string
  initials: string
  avatar?: string
  password_hash?: string
  isAdmin?: boolean
  isPortalAdmin?: boolean
  registeredAt: string
}

export default function AuthPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')

  // Sign In state (clean, no demo credentials)
  const [signInEmail, setSignInEmail] = useState('')
  const [signInPassword, setSignInPassword] = useState('')
  const [showSignInPassword, setShowSignInPassword] = useState(false)

  // Sign Up state
  const [signUpName, setSignUpName] = useState('')
  const [signUpEmail, setSignUpEmail] = useState('')
  const [signUpAgency, setSignUpAgency] = useState('')
  const [signUpRole, setSignUpRole] = useState('')
  const [signUpPassword, setSignUpPassword] = useState('')
  const [showSignUpPassword, setShowSignUpPassword] = useState(false)

  // Status & feedback
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    // Pre-seed Portal Admin in client storage if not already present
    try {
      const storedUsersRaw = localStorage.getItem('kmm_registered_training_users')
      let users: TrainingUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : []
      if (!Array.isArray(users)) users = []

      const portalAdminExists = users.some(
        (u) => u.email.toLowerCase() === 'portaladmin@kiddiesmedia.org'
      )
      if (!portalAdminExists) {
        users.push({
          id: 'usr-portal-admin',
          name: 'Portal Administrator',
          email: 'portaladmin@kiddiesmedia.org',
          agency: 'KMM Training Directorate',
          role: 'portal_admin',
          roleLabel: 'Portal Admin',
          initials: 'PA',
          avatar:
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          password_hash: '$2b$10$98fpe23jR5.ghvcK9E.frekjP0sIn0XsRfb1HEg3/MFmR6P6wpuom',
          isAdmin: true,
          isPortalAdmin: true,
          registeredAt: '2026-01-01T00:00:00.000Z',
        })
        localStorage.setItem('kmm_registered_training_users', JSON.stringify(users))
      }
    } catch (seedErr) {
      console.warn('Could not pre-seed portal admin in local cache:', seedErr)
    }
  }, [])

  // Handle Sign In submission
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    setSuccessMessage(null)

    const email = signInEmail.trim().toLowerCase()
    const password = signInPassword

    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid official email address.')
      return
    }
    if (!password) {
      setErrorMessage('Please enter your password.')
      return
    }

    setIsLoading(true)

    try {
      let matchedUser: TrainingUser | undefined
      try {
        const storedUsersRaw = localStorage.getItem('kmm_registered_training_users')
        if (storedUsersRaw) {
          const storedUsers: TrainingUser[] = JSON.parse(storedUsersRaw)
          matchedUser = storedUsers.find((u) => u.email.toLowerCase() === email)
        }
      } catch (readErr) {
        console.warn('Could not read registered users store:', readErr)
      }

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          fallbackUser: matchedUser,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data?.error || 'Invalid credentials. Password incorrect.')
      }

      const isUserPortalAdmin = Boolean(
        data.user?.isPortalAdmin ||
          data.user?.role === 'portal_admin' ||
          data.user?.role === 'portal admn' ||
          data.user?.roleLabel?.toLowerCase().includes('portal admin') ||
          data.user?.roleLabel?.toLowerCase().includes('portal admn') ||
          matchedUser?.isPortalAdmin ||
          email === 'portaladmin@kiddiesmedia.org' ||
          email === 'admin@kmmtraining.org'
      )

      const authenticatedUser: TrainingUser = {
        id: data.user?.id || matchedUser?.id || `TP-${Date.now().toString().slice(-6)}`,
        name: data.user?.name || matchedUser?.name || email.split('@')[0],
        email: data.user?.email || email,
        agency: data.user?.agency || matchedUser?.agency || 'Lovetoons Content Operations',
        role: isUserPortalAdmin
          ? 'portal_admin'
          : data.user?.roleLabel ||
            data.user?.role ||
            matchedUser?.role ||
            'Child Safeguarding Officer',
        roleLabel: isUserPortalAdmin
          ? 'Portal Admin'
          : data.user?.roleLabel ||
            data.user?.role ||
            matchedUser?.role ||
            'Child Safeguarding Officer',
        initials:
          data.user?.initials || matchedUser?.initials || (isUserPortalAdmin ? 'PA' : 'KM'),
        isAdmin:
          isUserPortalAdmin ||
          data.user?.role === 'admin' ||
          data.user?.roleLabel?.toLowerCase().includes('admin') ||
          matchedUser?.isAdmin ||
          false,
        isPortalAdmin: isUserPortalAdmin,
        registeredAt:
          data.user?.created_at || matchedUser?.registeredAt || new Date().toISOString(),
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('kmm_training_user', JSON.stringify(authenticatedUser))
        localStorage.setItem('kmm_auth_officer', authenticatedUser.name)
      }

      setSuccessMessage(`Welcome back, ${authenticatedUser.name}! Launching Training Portal...`)
      setTimeout(() => {
        if (isUserPortalAdmin) {
          router.push('/training-portal?tab=admin')
        } else {
          router.push('/training-portal')
        }
      }, 500)
    } catch (err: any) {
      setErrorMessage(err?.message || 'Authentication failed. Please check your credentials.')
      setIsLoading(false)
    }
  }

  // Handle Sign Up submission
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    setSuccessMessage(null)

    const name = signUpName.trim()
    const email = signUpEmail.trim().toLowerCase()
    const agency = signUpAgency.trim()
    const role = signUpRole.trim()
    const password = signUpPassword
    const isPortalAdmin =
      role === 'Portal Admin' || role === 'portal_admin' || email.includes('portaladmin')
    const isAdmin =
      isPortalAdmin || role.toLowerCase().includes('admin') || email.includes('admin')
    const finalRoleKey = isPortalAdmin
      ? 'portal_admin'
      : role.toLowerCase().includes('admin')
        ? 'agency_admin'
        : 'reviewer'

    if (!name) {
      setErrorMessage('Please provide your full name or title.')
      return
    }
    if (!email || !email.includes('@')) {
      setErrorMessage('Please provide a valid ministry email address.')
      return
    }
    if (!agency) {
      setErrorMessage('Please enter your ministry or department.')
      return
    }
    if (!role) {
      setErrorMessage('Please enter your officer designation.')
      return
    }
    if (!password || password.length < 6) {
      setErrorMessage('Please create a secure password of at least 6 characters.')
      return
    }

    setIsLoading(true)

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, agency, role, password, isAdmin }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data?.error || 'Registration failed.')
      }

      const initials =
        name
          .split(' ')
          .filter(Boolean)
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase() || 'KM'

      const newUser: TrainingUser = {
        id: data.user?.id || `TP-${Date.now().toString().slice(-6)}`,
        name,
        email,
        agency,
        role: finalRoleKey,
        roleLabel: role,
        initials,
        isAdmin,
        isPortalAdmin,
        password_hash: data.user?.password_hash,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
        registeredAt: new Date().toISOString(),
      }

      try {
        const storedUsersRaw = localStorage.getItem('kmm_registered_training_users')
        const storedUsers: TrainingUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : []
        const withoutOld = storedUsers.filter((u) => u.email.toLowerCase() !== email)
        withoutOld.push(newUser)
        localStorage.setItem('kmm_registered_training_users', JSON.stringify(withoutOld))
      } catch (storeErr) {
        console.warn('Storage write error:', storeErr)
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('kmm_training_user', JSON.stringify(newUser))
        localStorage.setItem('kmm_auth_officer', newUser.name)
      }

      setSuccessMessage(`Account registered successfully! Welcome to KMM, ${name}!`)
      setTimeout(() => {
        router.push('/training-portal')
      }, 700)
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to complete registration.')
      setIsLoading(false)
    }
  }

  return (
    <KmmPageShell
      badgeTag="Academy"
      badge="Content Safeguarding & Accreditation"
      title={
        mode === 'signin' ? (
          <>
            Training Portal <span>Sign In</span>
          </>
        ) : (
          <>
            Officer <span>Registration</span>
          </>
        )
      }
      subtitle={
        mode === 'signin'
          ? 'Sign in to access training modules, interactive compliance tools, and official templates.'
          : 'Create an account to access the KMM Training Portal and track your learning progress.'
      }
      activeNav="auth"
    >
      <div className="sub-grid auth-grid">
        {/* Left Navy Context Card */}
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
                KMM Training Portal
              </div>
              <div className="text-xs font-semibold text-[#8fd8ff] uppercase tracking-wider">
                Institutional Academy
              </div>
            </div>
          </div>

          <p className="text-sm text-[#c7d5f7] leading-relaxed">
            Equips ministry departments, animation studios, and creative teams with the curriculum,
            utilities, and release deeds required for children&apos;s media stewardship.
          </p>

          <div className="space-y-3.5 pt-2">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-9 h-9 rounded-xl bg-[#ffc21a] text-[#0a1530] flex items-center justify-center shrink-0">
                <BookOpen className="size-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">8 Core Masterclasses</div>
                <div className="text-xs text-[#b9c8ee]">
                  Child safeguarding, broadcast standards, scriptural fidelity, and IP clearance.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-9 h-9 rounded-xl bg-[#0a84d6] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="size-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Practical Audit Tools</div>
                <div className="text-xs text-[#b9c8ee]">
                  Safeguarding audit checklist, age-rating calculator, and IP clearance verifier.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-9 h-9 rounded-xl bg-[#ff4f7b] text-white flex items-center justify-center shrink-0">
                <FileCheck2 className="size-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Supporting Documents</div>
                <div className="text-xs text-[#b9c8ee]">
                  Gazetted charters, minor release deeds, and COPPA broadcast guidelines.
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#b9c8ee]">
            <span>Need the IP Registry instead?</span>
            <Link href="/signin" className="text-[#ffc21a] font-bold hover:underline">
              IP Portal Sign In →
            </Link>
          </div>
        </aside>

        {/* Right Form Card */}
        <section className="kmm-card">
          <div className="kmm-seg" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              className={mode === 'signin' ? 'active' : ''}
              onClick={() => {
                setMode('signin')
                setErrorMessage(null)
                setSuccessMessage(null)
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={mode === 'signup' ? 'active' : ''}
              onClick={() => {
                setMode('signup')
                setErrorMessage(null)
                setSuccessMessage(null)
              }}
            >
              Create Account
            </button>
          </div>

          {errorMessage && (
            <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700">
              <AlertCircle className="size-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {mode === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="kmm-label" htmlFor="auth-signin-email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                  <input
                    id="auth-signin-email"
                    type="email"
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    placeholder="officer@lovetoons.tv"
                    autoComplete="username"
                    required
                    className="kmm-input kmm-input-icon"
                  />
                </div>
              </div>

              <div>
                <label className="kmm-label" htmlFor="auth-signin-password">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                  <input
                    id="auth-signin-password"
                    type={showSignInPassword ? 'text' : 'password'}
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    required
                    className="kmm-input kmm-input-icon pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignInPassword((prev) => !prev)}
                    aria-label={showSignInPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showSignInPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn sun w-full justify-center mt-2 disabled:opacity-70"
              >
                {isLoading ? (
                  <div className="size-5 rounded-full border-2 border-[#0a1530] border-t-transparent animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="size-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <label className="kmm-label" htmlFor="auth-signup-name">
                  Full Name / Officer Title
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                  <input
                    id="auth-signup-name"
                    type="text"
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    placeholder="e.g. Pastor Sarah Williams"
                    required
                    className="kmm-input kmm-input-icon"
                  />
                </div>
              </div>

              <div>
                <label className="kmm-label" htmlFor="auth-signup-email">
                  Official Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                  <input
                    id="auth-signup-email"
                    type="email"
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    placeholder="name@lovetoons.tv or ministry.org"
                    required
                    className="kmm-input kmm-input-icon"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="kmm-label" htmlFor="auth-signup-agency">
                    Ministry / Department
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                    <input
                      id="auth-signup-agency"
                      type="text"
                      value={signUpAgency}
                      onChange={(e) => setSignUpAgency(e.target.value)}
                      placeholder="e.g. Children's Ministry"
                      required
                      className="kmm-input kmm-input-icon"
                    />
                  </div>
                </div>

                <div>
                  <label className="kmm-label" htmlFor="auth-signup-role">
                    Officer Designation
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                    <input
                      id="auth-signup-role"
                      type="text"
                      value={signUpRole}
                      onChange={(e) => setSignUpRole(e.target.value)}
                      placeholder="e.g. Safeguarding Officer"
                      required
                      className="kmm-input kmm-input-icon"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="kmm-label" htmlFor="auth-signup-password">
                  Create Password (min. 6 characters)
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                  <input
                    id="auth-signup-password"
                    type={showSignUpPassword ? 'text' : 'password'}
                    value={signUpPassword}
                    onChange={(e) => setSignUpPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="kmm-input kmm-input-icon pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignUpPassword((prev) => !prev)}
                    aria-label={showSignUpPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showSignUpPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn sun w-full justify-center mt-2 disabled:opacity-70"
              >
                {isLoading ? (
                  <div className="size-5 rounded-full border-2 border-[#0a1530] border-t-transparent animate-spin" />
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="size-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-slate-200/80 flex items-center justify-between text-xs font-semibold text-slate-500">
            <Link href="/" className="inline-flex items-center gap-1.5 hover:text-[#0a84d6]">
              <ArrowLeft className="size-3.5" />
              <span>Back to KMM Home</span>
            </Link>
            <Link href="/onboarding" className="hover:text-[#0a84d6]">
              Ministry Onboarding →
            </Link>
          </div>
        </section>
      </div>
    </KmmPageShell>
  )
}
