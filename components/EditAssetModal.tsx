'use client'

import React, { useState, useMemo } from 'react'
import { X, Check, UploadCloud, Plus, Trash2, Image as ImageIcon, Building2, ShieldAlert, Sparkles, GitBranch } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  AssetData,
  CategoryItem,
  SubcategoryItem,
  Agency,
  AssetContributor,
  IPPriorityTier,
  AIDeclaration,
  AIScopeOfUse,
  SourceMaterialProvenance,
  SourceMaterialType,
} from '@/types'
import { isEpisodeCategory, getCategoryGovernance } from '@/lib/categoryGovernance'

const DEFAULT_AGENCIES: Agency[] = [
  'Lovetoons',
  'Publishing Agency',
  'Digital Agency',
  'Academy Agency',
  'Educational Agency',
]

export interface EditAssetModalProps {
  isOpen: boolean
  onClose: () => void
  asset: AssetData
  onSave: (updatedData: Partial<AssetData>) => void
  categories: CategoryItem[]
  subcategories: SubcategoryItem[]
  agencies?: Agency[]
  isGlobalViewer?: boolean
}

export function EditAssetModal({
  isOpen,
  onClose,
  asset,
  onSave,
  categories,
  subcategories,
  agencies = DEFAULT_AGENCIES,
  isGlobalViewer = false,
}: EditAssetModalProps) {
  const [name, setName] = useState(asset.name)
  const [category, setCategory] = useState(asset.category)
  const [subcategory, setSubcategory] = useState(asset.subcategory || '')
  const [agency, setAgency] = useState<Agency>(asset.agency || 'Lovetoons')
  const [rightsHolder, setRightsHolder] = useState(asset.rightsHolder || '')
  const [description, setDescription] = useState(asset.description || '')
  const [tags, setTags] = useState((asset.tags || []).join(', '))
  const [posterUrl, setPosterUrl] = useState(asset.posterUrl || '')
  const [contributors, setContributors] = useState<AssetContributor[]>(asset.contributors || [])
  const [attributes, setAttributes] = useState<Record<string, any>>(asset.attributes || {})

  // IP Priority & Portfolio Intelligence
  const [ipPriorityTier, setIpPriorityTier] = useState<IPPriorityTier>(
    asset.ipPriorityTier || 'Tier 2 - Core Ministry'
  )
  const [commercialPotentialScore, setCommercialPotentialScore] = useState<number>(
    asset.commercialPotentialScore || 3
  )
  const [estimatedAudienceReach, setEstimatedAudienceReach] = useState<string>(
    asset.estimatedAudienceReach || ''
  )

  // Source & Provenance
  const [sourceType, setSourceType] = useState<SourceMaterialType>(
    asset.sourceProvenance?.sourceType || 'Original Creation'
  )
  const [sourceTitle, setSourceTitle] = useState(asset.sourceProvenance?.sourceTitle || '')
  const [originalAuthor, setOriginalAuthor] = useState(asset.sourceProvenance?.originalAuthor || '')
  const [scriptureReference, setScriptureReference] = useState(asset.sourceProvenance?.scriptureReference || '')
  const [adaptationNotes, setAdaptationNotes] = useState(asset.sourceProvenance?.adaptationNotes || '')
  const [chainOfTitleNotes, setChainOfTitleNotes] = useState(asset.sourceProvenance?.chainOfTitleNotes || '')

  // AI-Use Declaration
  const [isAIAssisted, setIsAIAssisted] = useState<boolean>(
    Boolean(asset.aiDeclaration?.isAIAssisted || asset.contentProvenance === 'AI Assisted' || asset.contentProvenance === 'Fully AI')
  )
  const [aiToolsText, setAiToolsText] = useState<string>(
    (asset.aiDeclaration?.toolsUsed || []).join(', ')
  )
  const [aiScopeOfUse, setAiScopeOfUse] = useState<AIScopeOfUse[]>(
    asset.aiDeclaration?.scopeOfUse || []
  )
  const [humanContributionPercent, setHumanContributionPercent] = useState<number>(
    asset.aiDeclaration?.humanContributionPercent ?? (asset.aiDeclaration?.isAIAssisted ? 75 : 100)
  )
  const [humanContributionDescription, setHumanContributionDescription] = useState<string>(
    asset.aiDeclaration?.humanContributionDescription || ''
  )
  const [externalMaterialIntroduced, setExternalMaterialIntroduced] = useState<boolean>(
    Boolean(asset.aiDeclaration?.externalMaterialIntroduced)
  )
  const [externalMaterialNotes, setExternalMaterialNotes] = useState<string>(
    asset.aiDeclaration?.externalMaterialNotes || ''
  )
  const [promptsSummary, setPromptsSummary] = useState<string>(
    asset.aiDeclaration?.promptsSummary || ''
  )

  // New contributor state
  const [newContribName, setNewContribName] = useState('')
  const [newContribRole, setNewContribRole] = useState('Lead 3D Animator')
  const [newContribAgency, setNewContribAgency] = useState<Agency>(asset.agency || 'Lovetoons')

  // Available subcategories for selected category
  const availableSubcategories = useMemo(() => {
    return subcategories.filter((s) => s.parentCategory === category)
  }, [subcategories, category])

  if (!isOpen) return null

  const handleAddContributor = () => {
    if (!newContribName.trim()) return
    const newContrib: AssetContributor = {
      id: `c-staff-${Date.now()}`,
      name: newContribName.trim(),
      role: newContribRole,
      agency: newContribAgency,
      contributionType: 'Core Creative',
    }
    setContributors((prev) => [...prev, newContrib])
    setNewContribName('')
  }

  const handleRemoveContributor = (idOrIndex: string | number) => {
    setContributors((prev) => prev.filter((c, idx) => (c.id ? c.id !== idOrIndex : idx !== idOrIndex)))
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPosterUrl(reader.result)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const tagList = tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    const cleanedAttributes: Record<string, any> = { ...(asset.attributes || {}) }
    if (attributes) {
      Object.entries(attributes).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          cleanedAttributes[key] = val
        } else {
          delete cleanedAttributes[key]
        }
      })
    }

    const parsedTools = aiToolsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    const updatedAI: AIDeclaration = {
      isAIAssisted,
      toolsUsed: isAIAssisted ? parsedTools : [],
      scopeOfUse: isAIAssisted ? aiScopeOfUse : [],
      humanContributionPercent: isAIAssisted ? humanContributionPercent : 100,
      humanContributionDescription:
        humanContributionDescription.trim() ||
        (isAIAssisted
          ? 'Human-directed creative assembly and editorial supervision.'
          : '100% Human-authored creative production.'),
      externalMaterialIntroduced,
      externalMaterialNotes: externalMaterialIntroduced ? externalMaterialNotes.trim() : undefined,
      promptsSummary: isAIAssisted && promptsSummary.trim() ? promptsSummary.trim() : undefined,
      complianceSignoff: true,
      declaredDate: asset.aiDeclaration?.declaredDate || new Date().toISOString().split('T')[0],
      declaredBy: asset.aiDeclaration?.declaredBy || 'Portal Officer',
    }

    const updatedProvenance: SourceMaterialProvenance = {
      sourceType,
      sourceTitle: sourceTitle.trim() || undefined,
      originalAuthor: originalAuthor.trim() || undefined,
      scriptureReference: scriptureReference.trim() || undefined,
      adaptationNotes: adaptationNotes.trim() || undefined,
      chainOfTitleNotes: chainOfTitleNotes.trim() || undefined,
    }

    onSave({
      name: name.trim(),
      category,
      subcategory,
      agency,
      unit: agency,
      rightsHolder: rightsHolder.trim(),
      description: description.trim(),
      tags: tagList,
      posterUrl: posterUrl.trim() ? posterUrl.trim() : undefined,
      contributors,
      ipPriorityTier,
      commercialPotentialScore,
      estimatedAudienceReach: estimatedAudienceReach.trim() || undefined,
      contentProvenance: isAIAssisted ? (humanContributionPercent <= 20 ? 'Fully AI' : 'AI Assisted') : 'Fully Custom',
      aiDeclaration: updatedAI,
      sourceProvenance: updatedProvenance,
      attributes: Object.keys(cleanedAttributes).length > 0 ? cleanedAttributes : undefined,
    })
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm animate-in fade-in duration-200 cursor-pointer overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white dark:border-white/10 dark:bg-[#1c202c] p-4 sm:p-6 shadow-2xl backdrop-blur-xl animate-in zoom-in-95 duration-200 cursor-default space-y-4 sm:space-y-5"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-black text-[#09245a] dark:text-white">Edit Asset Details & Metadata</h2>
              <span className="font-mono text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-0.5 rounded-lg ml-1">
                {asset.id}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Updates will prompt a confirmation step and will be permanently recorded in the ministry audit trail.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Asset Title */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Asset Name / Title *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-xs outline-none focus:border-blue-400 font-semibold"
              required
            />
          </div>

          {/* Category & Subcategory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value)
                  setSubcategory('')
                }}
                className="h-9 w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-xs outline-none focus:border-blue-400 font-medium"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name} className="dark:bg-slate-800 dark:text-white">
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="mt-1 flex items-center gap-1.5 text-[10px]">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Sub-Asset Hierarchy:</span>
                <span className="font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 dark:bg-blue-950/50 dark:border-blue-800/50 dark:text-blue-300 px-1.5 py-0.5 rounded">
                  {getCategoryGovernance(category).subAssetStructure}
                </span>
                {isEpisodeCategory(category) && (
                  <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/50 dark:border-emerald-800/50 dark:text-emerald-300 px-1.5 py-0.5 rounded">
                    Episodes Enabled
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Subcategory</label>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="h-9 w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-xs outline-none focus:border-blue-400 font-medium"
              >
                <option value="" className="dark:bg-slate-800 dark:text-white">Select Subcategory (Optional)</option>
                {availableSubcategories.map((s) => (
                  <option key={s.id} value={s.name} className="dark:bg-slate-800 dark:text-white">
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Agency & Rights Holder */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                Originating Entity / Agency
              </label>
              <div className="flex h-9 items-center justify-between rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-slate-800/60 px-3 text-xs font-bold text-slate-800 dark:text-slate-200">
                <div className="flex items-center gap-2 truncate">
                  <Building2 className="size-3.5 text-amber-500 shrink-0" />
                  <span className="truncate">{agency || asset.agency || 'Lovetoons'}</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 ml-2">
                  Authenticated
                </span>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Asset Owner / Rights Holder</label>
              <input
                type="text"
                value={rightsHolder}
                onChange={(e) => setRightsHolder(e.target.value)}
                placeholder="Registered Rights Holder (leave blank if unassigned)"
                className="h-9 w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-xs outline-none focus:border-blue-400 font-medium"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Asset Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Brief summary of storyline, themes, or production specs..."
              className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white p-2.5 text-xs outline-none focus:border-blue-400"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Tag Chips (comma-separated)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. Faith, 3D Animation, Character, Broadcast"
              className="h-9 w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-xs outline-none focus:border-blue-400"
            />
          </div>

          {/* Cover Artwork */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block font-bold text-slate-800 dark:text-white text-xs">Asset Cover Artwork (Optional)</label>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Image URL or Local Upload</span>
            </div>

            <div className="flex items-center gap-3">
              {/* Live Preview */}
              <div className="relative size-16 shrink-0 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
                {posterUrl.trim() ? (
                  <img
                    src={posterUrl}
                    alt="Preview"
                    className="size-full object-cover"
                    onError={(e) => {
                      ;(e.target as HTMLElement).style.display = 'none'
                    }}
                  />
                ) : (
                  <div className="size-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 text-white p-1 text-center select-none">
                    <span className="text-sm font-black tracking-wider leading-none">
                      {name.trim() ? name.trim().slice(0, 2).toUpperCase() : 'IP'}
                    </span>
                    <span className="text-[8px] font-semibold leading-tight line-clamp-1 opacity-80 px-0.5 mt-0.5">
                      {name.trim() || 'No Cover'}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <input
                  type="url"
                  value={posterUrl}
                  onChange={(e) => setPosterUrl(e.target.value)}
                  placeholder="https://... (Optional image URL)"
                  className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none focus:border-blue-400"
                />

                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer shadow-2xs">
                    <UploadCloud className="size-3 text-blue-600 dark:text-blue-400" />
                    <span>Upload Image</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>

                  {posterUrl.trim() && (
                    <button
                      type="button"
                      onClick={() => setPosterUrl('')}
                      className="text-red-600 hover:text-red-700 dark:text-red-400 font-semibold cursor-pointer"
                    >
                      Use Monogram Badge
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Staff Contributors Builder */}
          <div className="rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/40 dark:bg-blue-950/20 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="block font-bold text-[#09245a] dark:text-white text-xs">
                  Staff Contributors ({contributors.length})
                </label>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Contributing writers, animators, artists, or engineers</p>
              </div>
            </div>

            {/* Chips */}
            {contributors.length === 0 ? (
              <div className="rounded-lg border border-dashed border-blue-200 dark:border-blue-800/50 bg-white/70 dark:bg-slate-900/60 p-2.5 text-center text-xs text-slate-500 dark:text-slate-400">
                No contributors assigned yet.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
                {contributors.map((c, idx) => (
                  <div
                    key={c.id || idx}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-800 px-2.5 py-1.5 shadow-2xs text-xs"
                  >
                    <div className="grid size-6 place-items-center rounded bg-slate-800 dark:bg-blue-600 text-[10px] font-bold text-white uppercase">
                      {c.name.split(' ').map((n) => n[0]).join('').slice(0, 2) || 'ST'}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[120px]">{c.name}</div>
                      <div className="text-[10px] text-blue-700 dark:text-blue-400 truncate">{c.role}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveContributor(c.id || idx)}
                      className="text-slate-400 hover:text-red-500 transition ml-1 cursor-pointer"
                      title="Remove contributor"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add Contributor Mini-Row */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 border-t border-blue-100/80 dark:border-white/10 pt-2.5">
              <div className="sm:col-span-1">
                <input
                  type="text"
                  placeholder="Staff name..."
                  value={newContribName}
                  onChange={(e) => setNewContribName(e.target.value)}
                  className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none focus:border-blue-400"
                />
              </div>
              <div className="sm:col-span-1">
                <select
                  value={newContribRole}
                  onChange={(e) => setNewContribRole(e.target.value)}
                  className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2 text-xs outline-none focus:border-blue-400"
                >
                  <option value="Lead 3D Animator" className="dark:bg-slate-800">Lead 3D Animator</option>
                  <option value="Screenwriter & Author" className="dark:bg-slate-800">Screenwriter & Author</option>
                  <option value="Voice Artist / Director" className="dark:bg-slate-800">Voice Artist / Director</option>
                  <option value="Music Producer & Composer" className="dark:bg-slate-800">Music Producer & Composer</option>
                  <option value="Curriculum Author" className="dark:bg-slate-800">Curriculum Author</option>
                  <option value="Illustrator & Concept Artist" className="dark:bg-slate-800">Illustrator & Concept Artist</option>
                  <option value="Software Engineer" className="dark:bg-slate-800">Software Engineer</option>
                  <option value="UI/UX Designer" className="dark:bg-slate-800">UI/UX Designer</option>
                  <option value="Audio Sound Engineer" className="dark:bg-slate-800">Audio Sound Engineer</option>
                  <option value="Theological Reviewer" className="dark:bg-slate-800">Theological Reviewer</option>
                  <option value="Production Specialist" className="dark:bg-slate-800">Production Specialist</option>
                </select>
              </div>
              <div className="sm:col-span-1">
                <div
                  className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2 text-xs flex items-center font-semibold truncate"
                  title={agency || 'Lovetoons'}
                >
                  <span className="truncate">{agency || 'Lovetoons'}</span>
                </div>
              </div>
              <div className="sm:col-span-1">
                <button
                  type="button"
                  onClick={handleAddContributor}
                  className="h-8 w-full rounded-md bg-blue-600 font-bold text-white text-xs hover:bg-blue-700 transition cursor-pointer"
                >
                  + Add Staff
                </button>
              </div>
            </div>
          </div>

          {/* Dynamic Attributes (Optional) */}
          <div className="rounded-2xl border border-purple-100 dark:border-purple-900/40 bg-purple-50/40 dark:bg-purple-950/20 p-3.5 space-y-3">
            <label className="block font-bold text-purple-900 dark:text-purple-300 text-xs">
              Dynamic Attributes ({category})
            </label>

            {isEpisodeCategory(category) && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Episodes</label>
                  <input
                    type="number"
                    placeholder="e.g. 1"
                    value={attributes.episodesCount ?? ''}
                    onChange={(e) =>
                      setAttributes((prev) => ({
                        ...prev,
                        episodesCount: e.target.value ? Number(e.target.value) : undefined,
                      }))
                    }
                    className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Runtime (Mins)</label>
                  <input
                    type="number"
                    placeholder="e.g. 22"
                    value={attributes.durationMinutes ?? ''}
                    onChange={(e) =>
                      setAttributes((prev) => ({
                        ...prev,
                        durationMinutes: e.target.value ? Number(e.target.value) : undefined,
                      }))
                    }
                    className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Resolution</label>
                  <select
                    value={attributes.resolution || ''}
                    onChange={(e) =>
                      setAttributes((prev) => ({
                        ...prev,
                        resolution: e.target.value || undefined,
                      }))
                    }
                    className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2 text-xs outline-none"
                  >
                    <option value="" className="dark:bg-slate-800">Select (Optional)</option>
                    <option value="4K UHD" className="dark:bg-slate-800">4K UHD</option>
                    <option value="1080p Full HD" className="dark:bg-slate-800">1080p Full HD</option>
                    <option value="720p HD" className="dark:bg-slate-800">720p HD</option>
                  </select>
                </div>
              </div>
            )}

            {category.includes('Music') && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Audio Format</label>
                  <select
                    value={attributes.audioFormat || ''}
                    onChange={(e) =>
                      setAttributes((prev) => ({
                        ...prev,
                        audioFormat: e.target.value || undefined,
                      }))
                    }
                    className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2 text-xs outline-none"
                  >
                    <option value="" className="dark:bg-slate-800">Select (Optional)</option>
                    <option value="WAV (24-bit/48kHz)" className="dark:bg-slate-800">WAV (24-bit/48kHz)</option>
                    <option value="FLAC" className="dark:bg-slate-800">FLAC</option>
                    <option value="MP3 (320kbps)" className="dark:bg-slate-800">MP3 (320kbps)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Tempo (BPM)</label>
                  <input
                    type="number"
                    placeholder="e.g. 124"
                    value={attributes.bpm ?? ''}
                    onChange={(e) =>
                      setAttributes((prev) => ({
                        ...prev,
                        bpm: e.target.value ? Number(e.target.value) : undefined,
                      }))
                    }
                    className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Key</label>
                  <input
                    type="text"
                    placeholder="e.g. C Major"
                    value={attributes.keySignature ?? ''}
                    onChange={(e) =>
                      setAttributes((prev) => ({
                        ...prev,
                        keySignature: e.target.value || undefined,
                      }))
                    }
                    className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                  />
                </div>
              </div>
            )}

            {category.includes('Publishing') && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Page Count</label>
                  <input
                    type="number"
                    placeholder="e.g. 64"
                    value={attributes.pageCount ?? ''}
                    onChange={(e) =>
                      setAttributes((prev) => ({
                        ...prev,
                        pageCount: e.target.value ? Number(e.target.value) : undefined,
                      }))
                    }
                    className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">ISBN</label>
                  <input
                    type="text"
                    placeholder="978-..."
                    value={attributes.isbn ?? ''}
                    onChange={(e) =>
                      setAttributes((prev) => ({
                        ...prev,
                        isbn: e.target.value || undefined,
                      }))
                    }
                    className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                  />
                </div>
              </div>
            )}

            {category.includes('Consumer') && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Product SKU</label>
                  <input
                    type="text"
                    placeholder="LT-SKU-..."
                    value={attributes.sku ?? ''}
                    onChange={(e) =>
                      setAttributes((prev) => ({
                        ...prev,
                        sku: e.target.value || undefined,
                      }))
                    }
                    className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Manufacturer</label>
                  <input
                    type="text"
                    placeholder="e.g. Lovetoons Merch Co."
                    value={attributes.manufacturer ?? ''}
                    onChange={(e) =>
                      setAttributes((prev) => ({
                        ...prev,
                        manufacturer: e.target.value || undefined,
                      }))
                    }
                    className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                  />
                </div>
              </div>
            )}

            {(category.includes('Digital') || category.includes('Interactive')) && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Live Production URL</label>
                    <input
                      type="url"
                      placeholder="https://lovetoons.org"
                      value={attributes.liveUrl ?? ''}
                      onChange={(e) =>
                        setAttributes((prev) => ({
                          ...prev,
                          liveUrl: e.target.value || undefined,
                        }))
                      }
                      className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Git Repository URL</label>
                    <input
                      type="url"
                      placeholder="https://github.com/..."
                      value={attributes.gitRepoUrl ?? ''}
                      onChange={(e) =>
                        setAttributes((prev) => ({
                          ...prev,
                          gitRepoUrl: e.target.value || undefined,
                        }))
                      }
                      className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Server Host & Cloud Provider</label>
                    <input
                      type="text"
                      placeholder="e.g. AWS Cloud • Kubernetes (eu-west-1)"
                      value={attributes.serverHost ?? ''}
                      onChange={(e) =>
                        setAttributes((prev) => ({
                          ...prev,
                          serverHost: e.target.value || undefined,
                        }))
                      }
                      className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300 mb-0.5 text-[11px] font-semibold">Tech Stack & Frameworks</label>
                    <input
                      type="text"
                      placeholder="e.g. Next.js 15, TypeScript, PostgreSQL"
                      value={attributes.techStack ?? ''}
                      onChange={(e) =>
                        setAttributes((prev) => ({
                          ...prev,
                          techStack: e.target.value || undefined,
                        }))
                      }
                      className="h-8 w-full rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* IP Priority Classification & Portfolio Reach */}
          <div className="rounded-2xl border border-amber-200/80 dark:border-amber-800/40 bg-amber-50/40 dark:bg-amber-950/20 p-3.5 space-y-3">
            <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-300 text-xs">
              <ShieldAlert className="size-4 text-amber-600" />
              <span>IP Priority Classification &amp; Portfolio Reach</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">IP Priority Tier</label>
                <select
                  value={ipPriorityTier}
                  onChange={(e) => setIpPriorityTier(e.target.value as IPPriorityTier)}
                  className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2 text-xs outline-none cursor-pointer"
                >
                  <option value="Tier 1 - Sovereign Flagship">Tier 1 - Sovereign Flagship</option>
                  <option value="Tier 2 - Core Ministry">Tier 2 - Core Ministry</option>
                  <option value="Tier 3 - Supporting / Seasonal">Tier 3 - Supporting / Seasonal</option>
                  <option value="Tier 4 - Regional / Local">Tier 4 - Regional / Local</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Commercial Potential (1–5)</label>
                <select
                  value={commercialPotentialScore}
                  onChange={(e) => setCommercialPotentialScore(Number(e.target.value))}
                  className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2 text-xs outline-none cursor-pointer"
                >
                  <option value={5}>5 — High Global Commercial Value</option>
                  <option value={4}>4 — Strong Licensing Potential</option>
                  <option value={3}>3 — Standard Ministry Distribution</option>
                  <option value={2}>2 — Limited / Niche</option>
                  <option value={1}>1 — Internal / Archival Only</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Estimated Audience Reach</label>
                <input
                  type="text"
                  value={estimatedAudienceReach}
                  onChange={(e) => setEstimatedAudienceReach(e.target.value)}
                  placeholder="e.g. 2.5M+ Children Globally"
                  className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                />
              </div>
            </div>
          </div>

          {/* Ownership & Source Material Provenance */}
          <div className="rounded-2xl border border-blue-200/80 dark:border-blue-800/40 bg-blue-50/40 dark:bg-blue-950/20 p-3.5 space-y-3">
            <div className="flex items-center gap-2 font-bold text-[#09245a] dark:text-blue-300 text-xs">
              <GitBranch className="size-4 text-blue-600" />
              <span>Source Material &amp; Chain of Development Provenance</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Source Material Type</label>
                <select
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value as SourceMaterialType)}
                  className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2 text-xs outline-none cursor-pointer"
                >
                  <option value="Original Creation">Original Creation</option>
                  <option value="Scripture Adaptation">Scripture Adaptation</option>
                  <option value="Ministry Publication Adaptation">Ministry Publication Adaptation</option>
                  <option value="Derivative Work">Derivative Work</option>
                  <option value="Historical / Traditional">Historical / Traditional</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Source Title / Reference</label>
                <input
                  type="text"
                  value={sourceTitle}
                  onChange={(e) => setSourceTitle(e.target.value)}
                  placeholder="e.g. Rhapsody of Realities for Kids Vol. 4"
                  className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Original Author / Creator</label>
                <input
                  type="text"
                  value={originalAuthor}
                  onChange={(e) => setOriginalAuthor(e.target.value)}
                  placeholder="e.g. LoveWorld Publishing / Staff Writer"
                  className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Scripture Reference (if applicable)</label>
                <input
                  type="text"
                  value={scriptureReference}
                  onChange={(e) => setScriptureReference(e.target.value)}
                  placeholder="e.g. 1 Samuel 17"
                  className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Adaptation Notes</label>
                <input
                  type="text"
                  value={adaptationNotes}
                  onChange={(e) => setAdaptationNotes(e.target.value)}
                  placeholder="How source material was adapted..."
                  className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Chain of Title Notes</label>
                <input
                  type="text"
                  value={chainOfTitleNotes}
                  onChange={(e) => setChainOfTitleNotes(e.target.value)}
                  placeholder="Rights transfer from creator to KMM..."
                  className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                />
              </div>
            </div>
          </div>

          {/* AI-Use Declaration */}
          <div className="rounded-2xl border border-cyan-200/80 dark:border-cyan-800/40 bg-cyan-50/40 dark:bg-cyan-950/20 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-cyan-900 dark:text-cyan-300 text-xs">
                <Sparkles className="size-4 text-cyan-600" />
                <span>AI-Use Declaration &amp; Human Authorship</span>
              </div>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={isAIAssisted}
                  onChange={(e) => setIsAIAssisted(e.target.checked)}
                  className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                />
                <span>AI Tools Used in Production</span>
              </label>
            </div>

            {isAIAssisted && (
              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">AI Tools Employed (comma-separated)</label>
                    <input
                      type="text"
                      value={aiToolsText}
                      onChange={(e) => setAiToolsText(e.target.value)}
                      placeholder="e.g. Midjourney, Suno, ElevenLabs, ChatGPT"
                      className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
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
                      className="w-full accent-cyan-600 cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">AI Scope of Use</label>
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
                    ).map(([key, label]) => {
                      const active = aiScopeOfUse.includes(key)
                      return (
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
                            active
                              ? 'bg-cyan-600 text-white border-cyan-600'
                              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'
                          )}
                        >
                          {label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Human Contribution Description</label>
                  <input
                    type="text"
                    value={humanContributionDescription}
                    onChange={(e) => setHumanContributionDescription(e.target.value)}
                    placeholder="e.g. Hand-rigged 2D character over AI-assisted backgrounds"
                    className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Prompts / Generation Parameters Summary</label>
                  <input
                    type="text"
                    value={promptsSummary}
                    onChange={(e) => setPromptsSummary(e.target.value)}
                    placeholder="Summary of key prompts or model seeds used..."
                    className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={externalMaterialIntroduced}
                      onChange={(e) => setExternalMaterialIntroduced(e.target.checked)}
                      className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                    />
                    <span>External / Third-Party Reference Material Introduced</span>
                  </label>
                  {externalMaterialIntroduced && (
                    <input
                      type="text"
                      value={externalMaterialNotes}
                      onChange={(e) => setExternalMaterialNotes(e.target.value)}
                      placeholder="Describe external datasets, reference images, or licensed samples..."
                      className="h-8 w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-2.5 text-xs outline-none"
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-100 dark:border-white/10 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1c202c] px-4 py-2.5 sm:py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition cursor-pointer text-center justify-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#2f80ed] hover:bg-[#256fd1] px-5 py-2.5 sm:py-2 text-xs font-bold text-white shadow-md shadow-blue-500/25 transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
            >
              <Check className="size-3.5" />
              <span>Save Modifications</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
