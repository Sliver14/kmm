'use client'

import React, { useState, useEffect } from 'react'
import {
  X,
  Crown,
  BadgeCheck,
  Globe2,
  Clapperboard,
  Music,
  Sparkles,
  AlertTriangle,
  Check,
  Send,
  FileText,
  ShieldCheck,
  UploadCloud,
  FileCheck,
  Trash2,
  Paperclip,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  AssetData,
  RightsRecord,
  RightsDocument,
  GovernancePillarKey,
  GovernancePillarUpdatePayload,
  ContentProvenance,
  AIDeclaration,
  AIScopeOfUse,
  SourceMaterialProvenance,
  SourceMaterialType,
} from '@/types'
import { useLovetoonsData } from '@/lib/store/DataContext'

export interface GovernancePillarModalProps {
  isOpen: boolean
  onClose: () => void
  asset: AssetData | RightsRecord
  activePillar: GovernancePillarKey | null
  onSaveSuccess?: (pillar: GovernancePillarKey, payload: GovernancePillarUpdatePayload) => void
}

export function GovernancePillarModal({
  isOpen,
  onClose,
  asset,
  activePillar,
  onSaveSuccess,
}: GovernancePillarModalProps) {
  const { updateAssetGovernancePillar, showToast } = useLovetoonsData()

  // Form State initialized from asset
  const [owner, setOwner] = useState('')
  const [ownerCertificateRef, setOwnerCertificateRef] = useState('')
  const [trademarkStatus, setTrademarkStatus] = useState<'Registered' | 'Pending Filing' | 'In Progress' | 'Unregistered'>('Unregistered')
  const [distributionLicense, setDistributionLicense] = useState('None')
  const [productionLicensees, setProductionLicensees] = useState('None')
  const [territory, setTerritory] = useState('None')
  const [territoryClearanceStatus, setTerritoryClearanceStatus] = useState<
    'Cleared Global' | 'Cleared Regional' | 'Pending Clearance' | 'Restricted' | 'Unassigned' | 'None'
  >('Pending Clearance')
  const [contentProvenance, setContentProvenance] = useState<ContentProvenance>('Fully Custom')
  const [songWriter, setSongWriter] = useState('')
  const [songWriterProvenance, setSongWriterProvenance] = useState<ContentProvenance>('Fully Custom')
  const [justificationNotes, setJustificationNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Document Attachment State (PDF, DOC, DOCX, Releases, Consents, Vendor Contracts)
  const [attachedFile, setAttachedFile] = useState<File | null>(null)
  const [docName, setDocName] = useState('')
  const [docSize, setDocSize] = useState('')
  const [docType, setDocType] = useState('PDF')
  const [docNotes, setDocNotes] = useState('')
  const [docExpiryDate, setDocExpiryDate] = useState('')
  const [docIsPerpetual, setDocIsPerpetual] = useState(true)
  const [docMinorTalentAge, setDocMinorTalentAge] = useState('')
  const [docParentGuardianName, setDocParentGuardianName] = useState('')
  const [docVendorContractType, setDocVendorContractType] = useState('Animation Studio')

  // Detailed AI Declaration & Source Provenance State
  const [aiToolsText, setAiToolsText] = useState('')
  const [aiScopeOfUse, setAiScopeOfUse] = useState<AIScopeOfUse[]>([])
  const [humanContributionPercent, setHumanContributionPercent] = useState(100)
  const [humanContributionDescription, setHumanContributionDescription] = useState('')
  const [externalMaterialIntroduced, setExternalMaterialIntroduced] = useState(false)
  const [externalMaterialNotes, setExternalMaterialNotes] = useState('')
  const [promptsSummary, setPromptsSummary] = useState('')
  const [sourceType, setSourceType] = useState<SourceMaterialType>('Original Creation')
  const [sourceTitle, setSourceTitle] = useState('')
  const [originalAuthor, setOriginalAuthor] = useState('')
  const [adaptationNotes, setAdaptationNotes] = useState('')
  const [chainOfTitleNotes, setChainOfTitleNotes] = useState('')

  // Reset or populate fields whenever activePillar or asset changes
  useEffect(() => {
    if (!asset || !isOpen) return

    const attrs = (asset as any).attributes || {}
    setOwner(asset.owner || (asset as any).rightsHolder || attrs.owner || attrs.rightsHolder || '')
    setOwnerCertificateRef(asset.ownerCertificateRef || attrs.ownerCertificateRef || '')
    setTrademarkStatus((asset.trademarkStatus as any) || attrs.trademarkStatus || 'Unregistered')
    setDistributionLicense(asset.distributionLicense || attrs.distributionLicense || 'None')
    setProductionLicensees(asset.productionLicensees || attrs.productionLicensees || 'None')
    setTerritory(asset.territory || attrs.territory || 'None')
    setTerritoryClearanceStatus((asset.territoryClearanceStatus as any) || attrs.territoryClearanceStatus || 'Pending Clearance')
    setContentProvenance(asset.contentProvenance || attrs.contentProvenance || 'Fully Custom')
    setSongWriter(asset.songWriter || attrs.songWriter || '')
    setSongWriterProvenance(asset.songWriterProvenance || attrs.songWriterProvenance || 'Fully Custom')
    setJustificationNotes('')
    setAttachedFile(null)
    setDocName('')
    setDocSize('')
    setDocType('PDF')
    setDocNotes('')
    setDocExpiryDate('')
    setDocIsPerpetual(true)
    setDocMinorTalentAge('')
    setDocParentGuardianName('')
    setDocVendorContractType('Animation Studio')

    const existingAI = (asset as any).aiDeclaration as AIDeclaration | undefined
    setAiToolsText((existingAI?.toolsUsed || []).join(', '))
    setAiScopeOfUse(existingAI?.scopeOfUse || [])
    setHumanContributionPercent(existingAI?.humanContributionPercent ?? (asset.contentProvenance === 'AI Assisted' ? 75 : asset.contentProvenance === 'Fully AI' ? 15 : 100))
    setHumanContributionDescription(existingAI?.humanContributionDescription || '')
    setExternalMaterialIntroduced(Boolean(existingAI?.externalMaterialIntroduced))
    setExternalMaterialNotes(existingAI?.externalMaterialNotes || '')
    setPromptsSummary(existingAI?.promptsSummary || '')

    const existingProv = (asset as any).sourceProvenance as SourceMaterialProvenance | undefined
    setSourceType(existingProv?.sourceType || 'Original Creation')
    setSourceTitle(existingProv?.sourceTitle || '')
    setOriginalAuthor(existingProv?.originalAuthor || '')
    setAdaptationNotes(existingProv?.adaptationNotes || '')
    setChainOfTitleNotes(existingProv?.chainOfTitleNotes || '')
  }, [asset, activePillar, isOpen])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAttachedFile(file)
      setDocName(file.name)
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1)
      setDocSize(`${sizeMb} MB`)
      const ext = file.name.split('.').pop()?.toUpperCase() || 'PDF'
      setDocType(ext === 'DOC' || ext === 'DOCX' ? ext : 'PDF')
    }
  }

  const handleRemoveFile = () => {
    setAttachedFile(null)
    setDocName('')
    setDocSize('')
    setDocType('PDF')
    setDocNotes('')
  }

  if (!isOpen || !activePillar) return null

  const isAudioCategory =
    (asset.category || '').toLowerCase().includes('audio') ||
    (asset.category || '').toLowerCase().includes('music') ||
    (asset.category || '').toLowerCase().includes('song')

  const isVideoCategory =
    (asset.category || '').toLowerCase().includes('tv') ||
    (asset.category || '').toLowerCase().includes('video') ||
    (asset.category || '').toLowerCase().includes('animation') ||
    (asset.category || '').toLowerCase().includes('film')

  // Pillar Titles and Icons
  const pillarMeta: Record<
    GovernancePillarKey,
    {
      title: string
      badge: string
      color: string
      badgeBg: string
      icon: React.ReactNode
      description: string
    }
  > = {
    legal_owner: {
      title: '1. Assign Legal Ownership & Title Deed',
      badge: 'Ownership Title',
      color: 'text-amber-500',
      badgeBg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300',
      icon: <Crown className="size-4 text-amber-500" />,
      description: 'Update ministerial title holder and certified legal deed filing reference.',
    },
    trademark_license: {
      title: '2. Trademark & Distribution Licensing',
      badge: 'IP Protection',
      color: 'text-purple-500',
      badgeBg: 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300',
      icon: <BadgeCheck className="size-4 text-purple-500" />,
      description: 'Define official trademark registration status and universal distribution terms.',
    },
    territory: {
      title: '3. Territory Scope & Clearance',
      badge: 'Territory Rights',
      color: 'text-amber-500',
      badgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
      icon: <Globe2 className="size-4 text-amber-500" />,
      description: 'Configure authorized global or regional clearance territories for this asset.',
    },
    production_rights: {
      title: '4. Broadcast & Production Rights',
      badge: 'Production & Broadcast',
      color: 'text-indigo-500',
      badgeBg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300',
      icon: <Clapperboard className="size-4 text-indigo-500" />,
      description: 'Authorize licensed production studios, broadcast networks, and publishing entities.',
    },
    ai_provenance: {
      title: '5. AI Content & Provenance Classification',
      badge: 'Provenance Matrix',
      color: 'text-cyan-500',
      badgeBg: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/70 dark:text-cyan-300',
      icon: <Sparkles className="size-4 text-cyan-500" />,
      description: 'Declare AI generation attribution, authorial integrity, and composer provenance.',
    },
  }

  const currentMeta = pillarMeta[activePillar]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    const payload: GovernancePillarUpdatePayload = {}

    if (activePillar === 'legal_owner') {
      payload.owner = owner.trim() || 'Unassigned'
      payload.ownerCertificateRef = ownerCertificateRef.trim()
      payload.justification = justificationNotes.trim()
    } else if (activePillar === 'trademark_license') {
      payload.trademarkStatus = trademarkStatus
      payload.distributionLicense = distributionLicense.trim()
      payload.justification = justificationNotes.trim()
    } else if (activePillar === 'territory') {
      payload.territory = territory.trim()
      payload.territoryClearanceStatus = territoryClearanceStatus
      payload.justification = justificationNotes.trim()
    } else if (activePillar === 'production_rights') {
      payload.productionLicensees = productionLicensees.trim()
      payload.justification = justificationNotes.trim()
    } else if (activePillar === 'ai_provenance') {
      const isAI = contentProvenance !== 'Fully Custom'
      const parsedTools = aiToolsText.split(',').map((t) => t.trim()).filter(Boolean)
      payload.contentProvenance = contentProvenance
      payload.aiDeclaration = {
        isAIAssisted: isAI,
        toolsUsed: isAI ? parsedTools : [],
        scopeOfUse: isAI ? aiScopeOfUse : [],
        humanContributionPercent: isAI ? humanContributionPercent : 100,
        humanContributionDescription:
          humanContributionDescription.trim() ||
          (isAI ? 'Human-directed creative production.' : '100% Human-authored original work.'),
        externalMaterialIntroduced,
        externalMaterialNotes: externalMaterialIntroduced ? externalMaterialNotes.trim() : undefined,
        promptsSummary: isAI && promptsSummary.trim() ? promptsSummary.trim() : undefined,
        complianceSignoff: true,
        declaredDate: new Date().toISOString().split('T')[0],
        declaredBy: 'Governance Officer',
      }
      payload.sourceProvenance = {
        sourceType,
        sourceTitle: sourceTitle.trim() || undefined,
        originalAuthor: originalAuthor.trim() || undefined,
        adaptationNotes: adaptationNotes.trim() || undefined,
        chainOfTitleNotes: chainOfTitleNotes.trim() || undefined,
      }
      payload.songWriter = songWriter.trim()
      payload.songWriterProvenance = songWriterProvenance
      payload.justification = justificationNotes.trim()
    }

    // Attach Document Evidence if selected (only for legal, trademark, territory, and production pillars)
    if (activePillar !== 'ai_provenance' && (attachedFile || docName.trim())) {
      const targetDocName = docName.trim() || `${currentMeta.badge.replace(/\s+/g, '_')}_${asset.name.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`
      const newDoc: RightsDocument = {
        id: `doc-${Date.now()}`,
        name: targetDocName,
        size: docSize || '1.8 MB',
        date: 'Just now',
        type: docType,
        targetScope: 'asset',
        pillarKey: activePillar,
        notes: docNotes.trim() || `Supporting document uploaded for ${currentMeta.title}`,
        isPerpetual: docIsPerpetual,
        expiryDate: !docIsPerpetual && docExpiryDate ? docExpiryDate : undefined,
        minorTalentAge: docType === 'PARENTAL_CONSENT' && docMinorTalentAge ? Number(docMinorTalentAge) : undefined,
        parentGuardianName: docType === 'PARENTAL_CONSENT' && docParentGuardianName.trim() ? docParentGuardianName.trim() : undefined,
        vendorContractType: docType === 'VENDOR_CONTRACT' ? docVendorContractType : undefined,
      }
      payload.document = newDoc
    }

    try {
      const assetId = (asset as any).assetId || asset.id
      await updateAssetGovernancePillar(assetId, activePillar, payload, justificationNotes.trim())
      if (onSaveSuccess) {
        onSaveSuccess(activePillar, payload)
      }
      onClose()
    } catch (err: any) {
      console.error('Failed to submit pillar update:', err)
      showToast(err?.message || 'Failed to submit pillar for approval.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs animate-in fade-in cursor-pointer"
    >
      <div className="w-full max-w-xl rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white dark:border-white/10 dark:bg-[#1c202c] p-4 sm:p-6 shadow-2xl text-xs max-h-[92vh] overflow-y-auto cursor-default">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">
              {currentMeta.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  {currentMeta.title}
                </h3>
                <span
                  className={cn(
                    'rounded-md px-2 py-0.5 text-[9px] font-black uppercase tracking-wider',
                    currentMeta.badgeBg
                  )}
                >
                  Individual Pillar
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Target Asset: <strong className="text-slate-700 dark:text-slate-200">{asset.name}</strong>{' '}
                <span className="font-mono text-slate-400">({asset.id})</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Approval Requirement Warning Callout */}
        <div className="mt-4 rounded-2xl border border-amber-300/80 bg-amber-50/90 dark:border-amber-600/30 dark:bg-[#201a14] p-3.5 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          <div className="flex items-center gap-2 font-bold text-xs text-amber-800 dark:text-amber-300">
            <AlertTriangle className="size-3.5 text-amber-600 shrink-0" />
            <span>Ministerial Approval & Governance Audit Trail Required</span>
          </div>
          <p className="text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-300/80">
            Updating this pillar will immediately set the asset to <strong>Pending Review</strong> and queue an official clearance request in the <strong>Approvals Workflow</strong>.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* PILLAR 1: LEGAL OWNER */}
          {activePillar === 'legal_owner' && (
            <div className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Assign Legal Owner / Title Holder *
                  </label>
                  <button
                    type="button"
                    onClick={() => setOwner('Esteemed Executive Minister (Super Admin)')}
                    className="text-[10px] text-blue-600 hover:text-blue-700 dark:text-[#2f80ed] dark:hover:text-blue-300 font-semibold cursor-pointer underline"
                  >
                    Preset: Executive Minister
                  </button>
                </div>
                <input
                  type="text"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  placeholder="e.g. Esteemed Executive Minister (Super Admin)"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white px-3 text-xs outline-none focus:border-[#2f80ed] font-medium shadow-2xs"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Title Certificate Filing Reference
                  </label>
                  <button
                    type="button"
                    onClick={() => setOwnerCertificateRef(`CERT-EXEC-MIN-${new Date().getFullYear()}-HQ`)}
                    className="text-[10px] text-blue-600 hover:text-blue-700 dark:text-[#2f80ed] dark:hover:text-blue-300 font-semibold cursor-pointer underline"
                  >
                    Preset: Ministry HQ Ref
                  </button>
                </div>
                <input
                  type="text"
                  value={ownerCertificateRef}
                  onChange={(e) => setOwnerCertificateRef(e.target.value)}
                  placeholder="e.g. CERT-EXEC-MIN-2026-HQ"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white px-3 text-xs outline-none focus:border-[#2f80ed] font-mono text-[11px] shadow-2xs"
                />
              </div>

              <div className="rounded-xl bg-blue-50/70 dark:bg-[#131b2e] border border-blue-100 dark:border-blue-500/25 p-3 text-[11px] text-blue-900 dark:text-blue-300 flex items-center gap-2.5">
                <ShieldCheck className="size-4 text-blue-600 dark:text-[#2f80ed] shrink-0" />
                <span>All intellectual property created under Kiddies Media Ministry is vested solely in ministry leadership in perpetuity.</span>
              </div>
            </div>
          )}

          {/* PILLAR 2: TRADEMARK & LICENSING */}
          {activePillar === 'trademark_license' && (
            <div className="space-y-3.5">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Trademark Protection Status *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['Unregistered', 'Pending Filing', 'In Progress', 'Registered'] as const).map(
                    (statusOption) => {
                      const isSelected = trademarkStatus === statusOption
                      return (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() => setTrademarkStatus(statusOption)}
                          className={cn(
                            'p-2.5 rounded-xl border text-center transition font-semibold text-xs cursor-pointer',
                            isSelected
                              ? 'border-[#2f80ed] bg-blue-50 text-blue-900 dark:bg-[#2f80ed]/20 dark:text-blue-200 dark:border-[#2f80ed] shadow-2xs'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-[#141622] dark:text-slate-300 dark:hover:bg-white/5'
                          )}
                        >
                          {statusOption}
                        </button>
                      )
                    }
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Distribution License Scope *
                  </label>
                  <div className="flex gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setDistributionLicense('Exclusive Ministry Global Distribution')}
                      className="text-blue-600 hover:text-blue-700 dark:text-[#2f80ed] dark:hover:text-blue-300 font-semibold cursor-pointer underline"
                    >
                      Exclusive Global
                    </button>
                    <button
                      type="button"
                      onClick={() => setDistributionLicense('None')}
                      className="text-slate-500 hover:text-slate-700 dark:text-slate-400 font-semibold cursor-pointer underline"
                    >
                      None (Default)
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={distributionLicense}
                  onChange={(e) => setDistributionLicense(e.target.value)}
                  placeholder="e.g. Exclusive Ministry Global Distribution or None"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white px-3 text-xs outline-none focus:border-[#2f80ed] font-medium shadow-2xs"
                  required
                />
              </div>
            </div>
          )}

          {/* PILLAR 3: TERRITORY CLEARANCE */}
          {activePillar === 'territory' && (
            <div className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Cleared Territory *
                  </label>
                  <div className="flex gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setTerritory('Worldwide / Global')}
                      className="text-amber-600 hover:text-amber-700 dark:text-amber-400 font-semibold cursor-pointer underline"
                    >
                      Worldwide
                    </button>
                    <button
                      type="button"
                      onClick={() => setTerritory('None')}
                      className="text-slate-500 hover:text-slate-700 dark:text-slate-400 font-semibold cursor-pointer underline"
                    >
                      None (Default)
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={territory}
                  onChange={(e) => setTerritory(e.target.value)}
                  placeholder="e.g. Worldwide / Global or None"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white px-3 text-xs outline-none focus:border-[#2f80ed] font-medium shadow-2xs"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Clearance Status
                </label>
                <select
                  value={territoryClearanceStatus}
                  onChange={(e) => setTerritoryClearanceStatus(e.target.value as any)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white px-3 text-xs outline-none focus:border-[#2f80ed] cursor-pointer shadow-2xs"
                >
                  <option value="Pending Clearance" className="dark:bg-[#1c202c] dark:text-white">Pending Clearance (Review Required)</option>
                  <option value="Cleared Global" className="dark:bg-[#1c202c] dark:text-white">Cleared Global (Subject to Approval)</option>
                  <option value="Cleared Regional" className="dark:bg-[#1c202c] dark:text-white">Cleared Regional</option>
                  <option value="Restricted" className="dark:bg-[#1c202c] dark:text-white">Restricted</option>
                  <option value="None" className="dark:bg-[#1c202c] dark:text-white">None</option>
                </select>
              </div>
            </div>
          )}

          {/* PILLAR 4: BROADCAST & PRODUCTION RIGHTS */}
          {activePillar === 'production_rights' && (
            <div className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Authorized Production Licensees *
                  </label>
                  <div className="flex gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setProductionLicensees('Lovetoons Animation Studio, Kiddies Media Ministry Publishing, LoveWorld Media')}
                      className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-semibold cursor-pointer underline"
                    >
                      Kiddies Media Ministry Studios
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductionLicensees('None')}
                      className="text-slate-500 hover:text-slate-700 dark:text-slate-400 font-semibold cursor-pointer underline"
                    >
                      None (Default)
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={productionLicensees}
                  onChange={(e) => setProductionLicensees(e.target.value)}
                  placeholder="e.g. Lovetoons Animation Studio, Kiddies Media Ministry Publishing, LoveWorld Media or None"
                  className="w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white p-3 text-xs outline-none focus:border-[#2f80ed] font-medium shadow-2xs"
                  required
                />
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                Authorized licensees maintain physical production rights while all final master deliverables remain exclusively vested in Kiddies Media Ministry.
              </div>
            </div>
          )}

          {/* PILLAR 5: AI CONTENT & PROVENANCE */}
          {activePillar === 'ai_provenance' && (
            <div className="space-y-3.5">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Overall Content Provenance *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Fully Custom', 'AI Assisted', 'Fully AI'] as const).map((prov) => {
                    const isSelected = contentProvenance === prov
                    return (
                      <button
                        key={prov}
                        type="button"
                        onClick={() => setContentProvenance(prov)}
                        className={cn(
                          'p-2.5 rounded-xl border text-center transition font-semibold text-xs cursor-pointer',
                          isSelected
                            ? 'border-cyan-600 bg-cyan-50 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-500 shadow-2xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-[#141622] dark:text-slate-300 dark:hover:bg-white/5'
                        )}
                      >
                        {prov === 'Fully Custom' && '✦ Fully Custom'}
                        {prov === 'AI Assisted' && '⚡ AI Assisted'}
                        {prov === 'Fully AI' && '🤖 Fully AI'}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Music / Audio specific songwriter provenance */}
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Songwriter / Composer / Lead Author (Optional)
                </label>
                <input
                  type="text"
                  value={songWriter}
                  onChange={(e) => setSongWriter(e.target.value)}
                  placeholder="e.g. Kiddies Media Ministry Music Ministry (Staff Composer)"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white px-3 text-xs outline-none focus:border-[#2f80ed] font-medium shadow-2xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Composition Provenance
                </label>
                <select
                  value={songWriterProvenance}
                  onChange={(e) => setSongWriterProvenance(e.target.value as ContentProvenance)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white px-3 text-xs outline-none focus:border-[#2f80ed] cursor-pointer shadow-2xs"
                >
                  <option value="Fully Custom" className="dark:bg-[#1c202c] dark:text-white">Fully Custom (100% Human Composer / Staff Author)</option>
                  <option value="AI Assisted" className="dark:bg-[#1c202c] dark:text-white">AI Assisted (Generative Ideation / Human Arranged)</option>
                  <option value="Fully AI" className="dark:bg-[#1c202c] dark:text-white">Fully AI (Fully Synthesized)</option>
                </select>
              </div>

              {/* Full AI-Use Declaration Details */}
              {contentProvenance !== 'Fully Custom' && (
                <div className="rounded-xl border border-cyan-200/80 dark:border-cyan-800/40 bg-cyan-50/40 dark:bg-cyan-950/20 p-3.5 space-y-2.5">
                  <div className="font-bold text-cyan-900 dark:text-cyan-300 text-xs">
                    Detailed AI-Use Declaration
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">AI Tools Used (comma-separated)</label>
                      <input
                        type="text"
                        value={aiToolsText}
                        onChange={(e) => setAiToolsText(e.target.value)}
                        placeholder="e.g. Midjourney, ElevenLabs, Suno"
                        className="h-9 w-full rounded-lg border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white px-2.5 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">
                        Human Contribution ({humanContributionPercent}%)
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={humanContributionPercent}
                        onChange={(e) => setHumanContributionPercent(Number(e.target.value))}
                        className="w-full accent-cyan-600 cursor-pointer mt-2"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Scope of AI Use</label>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ['concept_art', 'Concept Art'],
                          ['backgrounds', 'Backgrounds'],
                          ['voice_synthesis', 'Voice Synthesis'],
                          ['script_outline', 'Script Outline'],
                          ['sound_effects', 'Sound Effects'],
                          ['final_animation', 'Final Animation'],
                          ['promotional', 'Promotional'],
                        ] as [AIScopeOfUse, string][]
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            setAiScopeOfUse((prev) =>
                              prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
                            )
                          }
                          className={cn(
                            'px-2 py-1 rounded-md border text-[10px] font-semibold transition cursor-pointer',
                            aiScopeOfUse.includes(key)
                              ? 'bg-cyan-600 text-white border-cyan-600'
                              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'
                          )}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Human Contribution Description</label>
                    <input
                      type="text"
                      value={humanContributionDescription}
                      onChange={(e) => setHumanContributionDescription(e.target.value)}
                      placeholder="Describe human creative direction & editing..."
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white px-2.5 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Prompts / Model Summary</label>
                    <input
                      type="text"
                      value={promptsSummary}
                      onChange={(e) => setPromptsSummary(e.target.value)}
                      placeholder="Key prompts or generation parameters..."
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white px-2.5 text-xs outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={externalMaterialIntroduced}
                        onChange={(e) => setExternalMaterialIntroduced(e.target.checked)}
                        className="rounded border-slate-300 text-cyan-600"
                      />
                      <span>External / Third-Party Material Introduced</span>
                    </label>
                    {externalMaterialIntroduced && (
                      <input
                        type="text"
                        value={externalMaterialNotes}
                        onChange={(e) => setExternalMaterialNotes(e.target.value)}
                        placeholder="Describe external material or training references..."
                        className="h-9 w-full rounded-lg border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white px-2.5 text-xs outline-none"
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Source Material & Chain of Title Provenance */}
              <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#141622] p-3.5 space-y-2.5">
                <div className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                  Source Material &amp; Chain of Development
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1 text-[11px]">Source Type</label>
                    <select
                      value={sourceType}
                      onChange={(e) => setSourceType(e.target.value as SourceMaterialType)}
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white dark:border-white/15 dark:bg-slate-900 dark:text-white px-2.5 text-xs outline-none cursor-pointer"
                    >
                      <option value="Original Creation">Original Creation</option>
                      <option value="Scripture Adaptation">Scripture Adaptation</option>
                      <option value="Ministry Publication Adaptation">Ministry Publication Adaptation</option>
                      <option value="Derivative Work">Derivative Work</option>
                      <option value="Historical / Traditional">Historical / Traditional</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1 text-[11px]">Source Title</label>
                    <input
                      type="text"
                      value={sourceTitle}
                      onChange={(e) => setSourceTitle(e.target.value)}
                      placeholder="Underlying publication or scripture..."
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white dark:border-white/15 dark:bg-slate-900 dark:text-white px-2.5 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1 text-[11px]">Original Author</label>
                    <input
                      type="text"
                      value={originalAuthor}
                      onChange={(e) => setOriginalAuthor(e.target.value)}
                      placeholder="Original creator / ministry..."
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white dark:border-white/15 dark:bg-slate-900 dark:text-white px-2.5 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1 text-[11px]">Chain of Title Notes</label>
                    <input
                      type="text"
                      value={chainOfTitleNotes}
                      onChange={(e) => setChainOfTitleNotes(e.target.value)}
                      placeholder="Transfer / adaptation notes..."
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white dark:border-white/15 dark:bg-slate-900 dark:text-white px-2.5 text-xs outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Supporting Certificate & Legal Document (DOC, PDF) - Not applicable for AI Provenance */}
          {activePillar !== 'ai_provenance' && (
            <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-gradient-to-br from-blue-50/50 via-white to-indigo-50/30 dark:from-[#141824] dark:via-[#161a29] dark:to-[#141824] p-4.5 space-y-3.5 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="grid size-7 place-items-center rounded-xl bg-blue-100 text-blue-700 dark:bg-[#2f80ed]/20 dark:text-[#2f80ed] border border-blue-200/60 dark:border-[#2f80ed]/30">
                    <Paperclip className="size-3.5" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-900 dark:text-white text-xs block">
                      Supporting Legal Document / Certificate
                    </label>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      Clearance deed, official registration, or signed licensing deed
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] text-blue-700 dark:text-blue-300 bg-blue-100/80 dark:bg-[#2f80ed]/15 border border-blue-200/80 dark:border-[#2f80ed]/30 px-2.5 py-0.5 rounded-full font-bold">
                  <ShieldCheck className="size-3" />
                  <span>Official Evidence</span>
                </span>
              </div>

              {attachedFile || docName ? (
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-emerald-300/80 bg-emerald-50/80 dark:border-emerald-500/30 dark:bg-emerald-950/30 shadow-2xs">
                  <div className="flex items-center gap-3 truncate">
                    <div className="grid size-9 place-items-center rounded-xl bg-emerald-600 text-white shrink-0 shadow-xs">
                      <FileCheck className="size-5" />
                    </div>
                    <div className="truncate">
                      <div className="font-bold text-slate-900 dark:text-white truncate text-xs flex items-center gap-1.5">
                        <span className="truncate">{docName}</span>
                        <span className="rounded bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.2 text-[9px] font-mono font-bold shrink-0">
                          {docType}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-2">
                        <span>Size: <strong className="text-slate-700 dark:text-slate-200">{docSize || 'File Attached'}</strong></span>
                        <span>•</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Evidence Ready for Review ✓</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="size-8 grid place-items-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
                    title="Remove file"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#2f80ed] dark:border-white/15 dark:hover:border-[#2f80ed] bg-white/90 hover:bg-white dark:bg-[#11131c] dark:hover:bg-[#131623] transition-all cursor-pointer group shadow-2xs">
                    <div className="size-11 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 grid place-items-center group-hover:scale-105 group-hover:border-blue-400 dark:group-hover:border-[#2f80ed] transition mb-2">
                      <UploadCloud className="size-5 text-slate-500 group-hover:text-[#2f80ed] dark:text-slate-400 dark:group-hover:text-[#2f80ed] transition" />
                    </div>
                    <span className="font-bold text-slate-800 dark:text-slate-100 text-xs text-center">
                      Click to upload or drag & drop legal document (.pdf, .doc, .docx)
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 text-center">
                      Official trademark certificates, clearance deeds, or territory licenses
                    </span>
                    <div className="flex items-center gap-1.5 mt-2.5">
                      <span className="rounded-md bg-slate-100 dark:bg-white/10 px-2 py-0.5 text-[9px] font-mono font-bold text-slate-600 dark:text-slate-300">PDF</span>
                      <span className="rounded-md bg-slate-100 dark:bg-white/10 px-2 py-0.5 text-[9px] font-mono font-bold text-slate-600 dark:text-slate-300">DOC</span>
                      <span className="rounded-md bg-slate-100 dark:bg-white/10 px-2 py-0.5 text-[9px] font-mono font-bold text-slate-600 dark:text-slate-300">DOCX</span>
                      <span className="text-[9px] text-slate-400 dark:text-slate-500 font-medium">• Up to 50MB</span>
                    </div>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              )}

              {/* Optional document notes/description */}
              <div>
                <input
                  type="text"
                  value={docNotes}
                  onChange={(e) => setDocNotes(e.target.value)}
                  placeholder="Document reference note (e.g. Registered with UK IPO ref #49921, Signed by Ministry Director)..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#11131c] dark:text-white px-3 text-xs outline-none focus:border-[#2f80ed] placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-2xs"
                />

                {/* Document Classification, Expiration & Safeguarding Metadata */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Document Category</label>
                    <select
                      value={docType}
                      onChange={(e) => setDocType(e.target.value)}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#11131c] dark:text-white px-2.5 text-xs outline-none cursor-pointer"
                    >
                      <option value="PDF">PDF Document</option>
                      <option value="DEED">Title Deed / Assignment</option>
                      <option value="LICENSE">Distribution / Sync License</option>
                      <option value="TALENT_RELEASE">Performer / Voice Talent Release</option>
                      <option value="PARENTAL_CONSENT">Parental / Guardian Consent (Minor)</option>
                      <option value="VENDOR_CONTRACT">Vendor / Studio Contract</option>
                      <option value="CERT">Official Registration Certificate</option>
                      <option value="DOCX">Word Agreement (DOCX)</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Validity / Expiry</label>
                      <label className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={docIsPerpetual}
                          onChange={(e) => setDocIsPerpetual(e.target.checked)}
                          className="rounded border-slate-300 text-blue-600"
                        />
                        <span>Perpetual</span>
                      </label>
                    </div>
                    {docIsPerpetual ? (
                      <div className="h-9 w-full rounded-xl border border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/40 dark:bg-emerald-950/30 px-3 flex items-center text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        Perpetual Ministry Rights
                      </div>
                    ) : (
                      <input
                        type="date"
                        value={docExpiryDate}
                        onChange={(e) => setDocExpiryDate(e.target.value)}
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#11131c] dark:text-white px-2.5 text-xs outline-none"
                      />
                    )}
                  </div>
                </div>

                {docType === 'PARENTAL_CONSENT' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Minor Talent Age</label>
                      <input
                        type="number"
                        min={1}
                        max={17}
                        value={docMinorTalentAge}
                        onChange={(e) => setDocMinorTalentAge(e.target.value)}
                        placeholder="e.g. 11"
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#11131c] dark:text-white px-2.5 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Parent / Legal Guardian Name</label>
                      <input
                        type="text"
                        value={docParentGuardianName}
                        onChange={(e) => setDocParentGuardianName(e.target.value)}
                        placeholder="Full name of consenting guardian"
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#11131c] dark:text-white px-2.5 text-xs outline-none"
                      />
                    </div>
                  </div>
                )}

                {docType === 'VENDOR_CONTRACT' && (
                  <div className="pt-1">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Vendor / Studio Contract Type</label>
                    <select
                      value={docVendorContractType}
                      onChange={(e) => setDocVendorContractType(e.target.value)}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#11131c] dark:text-white px-2.5 text-xs outline-none cursor-pointer"
                    >
                      <option value="Animation Studio">Animation Studio</option>
                      <option value="Freelance Talent NDA">Freelance Talent NDA</option>
                      <option value="Music Studio">Music Studio</option>
                      <option value="Software Vendor">Software Vendor</option>
                      <option value="Printing Press">Printing Press</option>
                      <option value="General Vendor">General Vendor</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Submission Audit Justification */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Filing Justification & Audit Notes *
            </label>
            <textarea
              rows={2}
              value={justificationNotes}
              onChange={(e) => setJustificationNotes(e.target.value)}
              placeholder="State the reason or ministerial authorization for this individual pillar update..."
              className="w-full rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141622] dark:text-white p-3 text-xs outline-none focus:border-[#2f80ed] placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-2xs"
              required
            />
          </div>

          {/* Modal Footer */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-100 dark:border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-full border border-slate-200 dark:border-white/15 px-5 py-2.5 sm:py-2 font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5 text-xs transition cursor-pointer text-center justify-center"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-[#2f80ed] hover:bg-[#256fd1] px-6 py-2.5 font-bold text-white shadow-md shadow-blue-500/25 text-xs flex items-center justify-center gap-2 transition active:scale-98 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Submitting Approval...</span>
              ) : (
                <>
                  <Send className="size-3.5" />
                  <span>Submit for Ministerial Approval</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
