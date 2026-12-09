'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Building2,
  User,
  Mail,
  Phone,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Send,
  Copy,
  Check,
  KeyRound,
  Lock,
} from 'lucide-react'
import { useLovetoonsData } from '@/lib/store/DataContext'
import type { MinistryOnboardingRequest } from '@/types'

const CATEGORY_OPTIONS = [
  'Animation & Cartoons',
  'Comics & Illustrated Literature',
  'Music, Jingles & Soundtracks',
  'Educational & Children Games',
  'Broadcast TV Series & Specials',
  'Puppetry & Creative Stage Acts',
  'Audio Affirmations & Podcasts',
  'Other Ministry Media',
]

const SCOPE_OPTIONS = [
  'Just starting / Concept stage',
  '1 - 5 completed assets',
  '6 - 20 assets in catalogue',
  '20+ active media assets',
]

const GOAL_OPTIONS = [
  'Documenting & stewarding IP on the Kiddies Media Ministry IP Portal',
  'Broadcast syndication on Lovetoons Mobile App & networks',
  'Official Copyright & IP Rights Protection',
  'Curriculum & Sunday School distribution',
  'Creative co-production & character licensing',
  'General ministerial registration & peer agency accreditation',
]

interface MinistryOnboardingFormProps {
  onSuccess?: (request: MinistryOnboardingRequest) => void
  embedded?: boolean
  className?: string
  isDark?: boolean
}

export function MinistryOnboardingForm({
  onSuccess,
  embedded = false,
  className = '',
  isDark = true,
}: MinistryOnboardingFormProps) {
  const router = useRouter()
  const { addOnboardingRequest, loginAsMinistry, showToast } = useLovetoonsData()

  const [ministryName, setMinistryName] = useState('')
  const [contactPerson, setContactPerson] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [categoryInterest, setCategoryInterest] = useState(CATEGORY_OPTIONS[0])
  const [estimatedAssetsCount, setEstimatedAssetsCount] = useState(SCOPE_OPTIONS[1])
  const [intendedUsage, setIntendedUsage] = useState(GOAL_OPTIONS[0])
  const [notes, setNotes] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedRequest, setSubmittedRequest] = useState<MinistryOnboardingRequest | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    if (!ministryName.trim()) {
      setErrorMessage('Please enter your Ministry or Department.')
      return
    }

    if (!contactPerson.trim()) {
      setErrorMessage('Please provide a Contact Person / Lead Officer name.')
      return
    }

    if (!email.trim()) {
      setErrorMessage('Please provide an official contact email or Kingschat handle.')
      return
    }

    setIsSubmitting(true)

    try {
      const created = await addOnboardingRequest({
        ministryName: ministryName.trim(),
        contactPerson: contactPerson.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || undefined,
        categoryInterest,
        estimatedAssetsCount,
        intendedUsage,
        notes: notes.trim() || undefined,
      })

      setSubmittedRequest(created)
      if (onSuccess) {
        onSuccess(created)
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to submit onboarding request. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setMinistryName('')
    setContactPerson('')
    setEmail('')
    setPhone('')
    setCategoryInterest(CATEGORY_OPTIONS[0])
    setEstimatedAssetsCount(SCOPE_OPTIONS[1])
    setIntendedUsage(GOAL_OPTIONS[0])
    setNotes('')
    setSubmittedRequest(null)
    setErrorMessage(null)
    setCopied(false)
  }

  const handleCopyCredentials = () => {
    if (!submittedRequest) return
    const textToCopy = [
      `=== KIDDIES MEDIA MINISTRIES - PORTAL ACCESS DETAILS ===`,
      `Ministry / Department: ${submittedRequest.ministryName}`,
      `Entity Identifier Code: ${submittedRequest.assignedCode || 'KMM-NEW'}`,
      `Portal Login Email: ${submittedRequest.portalLoginEmail || submittedRequest.email}`,
      `Secure Access Key: ${submittedRequest.accessKey || 'KMM-ACCESS-KEY'}`,
      `Status: Full Agency Peer Status (Equal to Lovetoons)`,
      `Portal URL: ${typeof window !== 'undefined' ? window.location.origin : ''}/ip-portal`,
    ].join('\n')

    navigator.clipboard.writeText(textToCopy)
    setCopied(true)
    showToast?.('Portal access credentials copied to clipboard!')
    setTimeout(() => setCopied(false), 3000)
  }

  const handleEnterPortal = () => {
    if (!submittedRequest) return
    loginAsMinistry(submittedRequest)
    router.push('/ip-portal')
  }

  // Confirmation Success View with Direct Access Details
  if (submittedRequest) {
    return (
      <div
        className={`kmm-card text-center ${
          isDark ? 'bg-[#0E1520] text-white border-emerald-500/30' : 'border-emerald-500/30'
        } ${className}`}
      >
        <div className="size-16 rounded-2xl bg-[#19c37d] text-[#0a1530] flex items-center justify-center mx-auto shadow-lg mb-4">
          <CheckCircle2 className="size-9 stroke-[2.2]" />
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-[#19c37d]/15 border border-[#19c37d]/30 text-emerald-700 mb-3">
          <ShieldCheck className="size-3.5" />
          <span>Full Agency Peer Status Granted · Equal to Lovetoons</span>
        </div>

        <h3
          className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0a1530] mb-2"
          style={{ fontFamily: 'var(--display)' }}
        >
          Ministry Registered &amp; Portal Access Issued!
        </h3>

        <p className="text-sm text-[#55648a] max-w-xl mx-auto leading-relaxed mb-6">
          Welcome aboard, <strong className="text-[#0a1530]">{submittedRequest.contactPerson}</strong>.{' '}
          <strong className="text-[#0a1530]">{submittedRequest.ministryName}</strong> is now
          registered as an active peer entity on the Kiddies Media Ministries IP Portal.
        </p>

        {/* Portal Access Details Card */}
        <div className="max-w-xl mx-auto rounded-2xl border border-slate-200 bg-[#f6f9ff] p-5 text-left mb-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <KeyRound className="size-4 text-[#f59e0b]" />
              <span className="text-xs font-bold text-[#0a1530] uppercase tracking-wider">
                Portal Access Credentials
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyCredentials}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white border border-slate-200 text-[#0a1530] hover:bg-slate-100 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="size-3.5 text-emerald-600" />
                  <span className="text-emerald-600">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  <span>Copy Details</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="sm:col-span-2 rounded-xl bg-white p-3 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Ministry / Department
              </span>
              <span className="font-bold text-[#0a1530] text-sm block truncate">
                {submittedRequest.ministryName}
              </span>
            </div>

            <div className="rounded-xl bg-white p-3 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Portal Login Email
              </span>
              <span className="font-mono font-bold text-[#005ea8] text-xs sm:text-sm block truncate">
                {submittedRequest.portalLoginEmail || submittedRequest.email}
              </span>
            </div>

            <div className="rounded-xl bg-white p-3 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Entity Identifier Code
              </span>
              <span className="font-mono font-bold text-purple-600 text-xs sm:text-sm block truncate">
                {submittedRequest.assignedCode ||
                  `KMM-${submittedRequest.id.slice(-4).toUpperCase()}`}
              </span>
            </div>

            <div className="sm:col-span-2 rounded-xl bg-[#ffc21a]/15 border border-[#ffc21a]/40 p-3">
              <span className="text-[10px] uppercase font-bold text-amber-700 block mb-1">
                Generated Secure Access Key (Password)
              </span>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-black text-amber-900 text-sm tracking-wider">
                  {submittedRequest.accessKey || 'KMM-ACCESS-KEY'}
                </span>
                <span className="text-[11px] font-semibold text-slate-600">
                  Role: Agency Admin
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex items-start gap-2.5 text-xs text-emerald-900">
            <Lock className="size-4 shrink-0 text-emerald-600 mt-0.5" />
            <div className="text-[11px] leading-relaxed">
              <strong>Zero-Selection Context:</strong> The portal automatically recognizes your
              entity ({submittedRequest.ministryName}) across all modals and forms.
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-xl mx-auto">
          <button
            type="button"
            onClick={handleEnterPortal}
            className="btn sun w-full sm:w-auto justify-center"
          >
            <span>Log In &amp; Start Adding IP</span>
            <ArrowRight className="size-4" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="btn night w-full sm:w-auto justify-center"
          >
            Register Another Department
          </button>
        </div>
      </div>
    )
  }

  // Active Form View matching .kmm-v2 Landing Design
  return (
    <form
      onSubmit={handleSubmit}
      className={`kmm-card relative overflow-hidden ${embedded ? '' : ''} ${className}`}
    >
      {/* Top Sun Accent Bar */}
      <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#ffc21a] via-[#ff4f7b] to-[#0a84d6]" />

      {/* Form Header */}
      <div className="border-b border-slate-200/80 pb-5 mb-6 pt-1">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-extrabold bg-[#ffc21a]/25 text-[#0a1530] mb-3 uppercase tracking-wider">
          <Sparkles className="size-3.5 text-[#0a1530]" />
          <span>Simple 2-Minute Registration · Secretariat Verified</span>
        </div>
        <h3
          className="text-2xl sm:text-[28px] font-extrabold text-[#0a1530] tracking-tight leading-tight"
          style={{ fontFamily: 'var(--display)' }}
        >
          Onboard Your Ministry or Department
        </h3>
        <p className="text-sm text-[#55648a] mt-1.5 leading-relaxed">
          Register your ministry entity to receive immediate IP Portal credentials and start
          documenting and stewarding your intellectual properties.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700 mb-5 flex items-center gap-2">
          <span>⚠</span>
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="space-y-4 sm:space-y-5 text-left">
        {/* Row 1: Ministry / Department */}
        <div>
          <label className="kmm-label" htmlFor="onboard-ministry">
            Ministry / Department <span className="text-rose-600">*</span>
          </label>
          <div className="relative">
            <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
            <input
              id="onboard-ministry"
              type="text"
              required
              value={ministryName}
              onChange={(e) => setMinistryName(e.target.value)}
              placeholder="e.g. Children's Ministry"
              className="kmm-input kmm-input-icon"
            />
          </div>
        </div>

        {/* Row 2: Contact Person & Official Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="kmm-label" htmlFor="onboard-contact">
              Contact Person / Lead Officer <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
              <input
                id="onboard-contact"
                type="text"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="e.g. Pastor Grace Okafor"
                className="kmm-input kmm-input-icon"
              />
            </div>
          </div>

          <div>
            <label className="kmm-label" htmlFor="onboard-email">
              Official Email / Kingschat Handle <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
              <input
                id="onboard-email"
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="officer@ministry.org or @kingschat"
                className="kmm-input kmm-input-icon"
              />
            </div>
          </div>
        </div>

        {/* Row 3: Phone & Primary Focus Area */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="kmm-label" htmlFor="onboard-phone">
              Phone Number <span className="text-slate-400 font-medium lowercase">(optional)</span>
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
              <input
                id="onboard-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 803 000 0000"
                className="kmm-input kmm-input-icon"
              />
            </div>
          </div>

          <div>
            <label className="kmm-label" htmlFor="onboard-category">
              Primary Media / Focus Area
            </label>
            <select
              id="onboard-category"
              value={categoryInterest}
              onChange={(e) => setCategoryInterest(e.target.value)}
              className="kmm-select cursor-pointer"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 4: Asset Readiness & Intended Collaboration Goal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="kmm-label" htmlFor="onboard-scope">
              Asset Readiness / Catalogue
            </label>
            <select
              id="onboard-scope"
              value={estimatedAssetsCount}
              onChange={(e) => setEstimatedAssetsCount(e.target.value)}
              className="kmm-select cursor-pointer"
            >
              {SCOPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="kmm-label" htmlFor="onboard-goal">
              Intended Collaboration Goal
            </label>
            <select
              id="onboard-goal"
              value={intendedUsage}
              onChange={(e) => setIntendedUsage(e.target.value)}
              className="kmm-select cursor-pointer"
            >
              {GOAL_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 5: Notes */}
        <div>
          <label className="kmm-label" htmlFor="onboard-notes">
            Brief Overview / Requirements{' '}
            <span className="text-slate-400 font-medium lowercase">(optional)</span>
          </label>
          <textarea
            id="onboard-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tell us briefly about your current productions, target audience, or specific accreditation assistance required..."
            className="kmm-textarea resize-y"
          />
        </div>

        {/* Submit Pill Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn sun w-full sm:w-auto justify-center disabled:opacity-60"
          >
            {isSubmitting ? (
              <div className="size-4 border-2 border-[#0a1530]/30 border-t-[#0a1530] rounded-full animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            <span>
              {isSubmitting
                ? 'Registering Ministry & Generating Access...'
                : 'Register Ministry & Generate Portal Access'}
            </span>
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </form>
  )
}
