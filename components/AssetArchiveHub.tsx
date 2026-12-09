'use client'

import React, { useState } from 'react'
import {
  Globe, Server, Code, Terminal, Download, FileText, Film, Music,
  Package, Database, Check, Copy, ExternalLink, ShieldCheck, HardDrive,
  FileCode, Sparkles, FolderArchive, Layers, ArrowDownToLine, Clock, Cloud, Smartphone,
  Plus, GitCommit, X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { AssetData, ArchiveFileStage, ArchiveFileItem, AssetVersion } from '@/types'
import { generateAssetArchive } from '@/lib/data/assetArchiveData'
import { useLovetoonsData } from '@/lib/store/DataContext'

interface AssetArchiveHubProps {
  asset: AssetData
  showToast: (msg: string) => void
}

const FILE_STAGES: ArchiveFileStage[] = [
  'Approved Master',
  'Final Version',
  'Editable Source',
  'Review Draft',
  'Prompt / AI Config',
]

function getStageBadgeClass(stage?: ArchiveFileStage): string {
  switch (stage) {
    case 'Approved Master':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'Final Version':
      return 'bg-blue-50 text-blue-700 border-blue-200'
    case 'Editable Source':
      return 'bg-purple-50 text-purple-700 border-purple-200'
    case 'Review Draft':
      return 'bg-amber-50 text-amber-700 border-amber-200'
    case 'Prompt / AI Config':
      return 'bg-cyan-50 text-cyan-700 border-cyan-200'
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200'
  }
}

function inferDefaultStage(file: ArchiveFileItem): ArchiveFileStage {
  if (file.fileStage) return file.fileStage
  const n = (file.name + ' ' + file.format).toLowerCase()
  if (n.includes('prompt')) return 'Prompt / AI Config'
  if (n.includes('draft') || n.includes('rough')) return 'Review Draft'
  if (n.includes('blend') || n.includes('psd') || n.includes('aep') || n.includes('prproj') || n.includes('source') || file.type === '3d' || file.type === 'design' || file.type === 'code') {
    return 'Editable Source'
  }
  return 'Approved Master'
}

export function AssetArchiveHub({ asset, showToast }: AssetArchiveHubProps) {
  const { updateAsset, currentUser } = useLovetoonsData()
  const archive = asset.archive || generateAssetArchive(asset)
  const isDigital = asset.category === 'Digital / Interactive Platform'
  const [copiedClone, setCopiedClone] = useState(false)
  const [copiedApi, setCopiedApi] = useState(false)
  const [stageFilter, setStageFilter] = useState<string>('All')

  // Add File / Version modal state
  const [isAddFileOpen, setIsAddFileOpen] = useState(false)
  const [newFileName, setNewFileName] = useState('')
  const [newFileFormat, setNewFileFormat] = useState('MP4 (4K Master)')
  const [newFileSize, setNewFileSize] = useState('245 MB')
  const [newFileType, setNewFileType] = useState<ArchiveFileItem['type']>('video')
  const [newFileStage, setNewFileStage] = useState<ArchiveFileStage>('Approved Master')
  const [newFileVersion, setNewFileVersion] = useState(asset.version || 'v1.1')
  const [newFileDesc, setNewFileDesc] = useState('')
  const [newChangelog, setNewChangelog] = useState('')

  const filesWithStages = archive.files.map((f) => ({
    ...f,
    fileStage: inferDefaultStage(f),
    version: f.version || asset.version || 'v1.0',
  }))

  const filteredFiles =
    stageFilter === 'All'
      ? filesWithStages
      : filesWithStages.filter((f) => f.fileStage === stageFilter)

  const versionHistory: AssetVersion[] =
    asset.versionHistory && asset.versionHistory.length > 0
      ? asset.versionHistory
      : [
          {
            id: `ver-init-${asset.id}`,
            version: asset.version || 'v1.0',
            stage: 'Approved Master',
            changelog: `Initial archive deposit for ${asset.name}.`,
            updatedBy: asset.creatorName || 'KMM Creative Team',
            updatedDate: asset.createdDate || 'Initial Release',
            fileName: archive.primaryMasterFile || filesWithStages[0]?.name,
            checksum: filesWithStages[0]?.checksum || 'sha256:7f83b1657ff19a4c',
          },
        ]

  const handleAddFileAndVersion = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newFileName.trim()) return
    const nowStr = new Date().toISOString().split('T')[0]
    const randomHash = `sha256:${Math.random().toString(16).slice(2, 10)}${Date.now().toString(16).slice(-8)}`

    const newItem: ArchiveFileItem = {
      id: `file-${Date.now()}`,
      name: newFileName.trim(),
      format: newFileFormat.trim() || 'FILE',
      size: newFileSize.trim() || '12 MB',
      type: newFileType,
      fileStage: newFileStage,
      version: newFileVersion.trim() || 'v1.1',
      updatedDate: nowStr,
      description: newFileDesc.trim() || `${newFileStage} deposit`,
      checksum: randomHash,
    }

    const newVer: AssetVersion = {
      id: `ver-${Date.now()}`,
      version: newFileVersion.trim() || 'v1.1',
      stage: newFileStage,
      changelog: newChangelog.trim() || `Added ${newFileStage}: ${newFileName.trim()}`,
      updatedBy: currentUser?.name || 'Portal Officer',
      updatedDate: nowStr,
      fileName: newFileName.trim(),
      checksum: randomHash,
    }

    updateAsset({
      ...asset,
      version: newFileVersion.trim() || asset.version,
      archive: {
        ...archive,
        files: [newItem, ...archive.files],
      },
      versionHistory: [newVer, ...versionHistory],
    })

    fetch(`/api/assets/${asset.id}/files`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: newItem.id,
        name: newItem.name,
        fileType: newItem.type,
        format: newItem.format,
        size: newItem.size,
        fileStage: newItem.fileStage,
        version: newItem.version,
        checksum: newItem.checksum,
        uploadedBy: currentUser?.name || 'Portal Officer',
      }),
    }).catch(console.error)

    setIsAddFileOpen(false)
    setNewFileName('')
    setNewFileDesc('')
    setNewChangelog('')
    showToast(`Added "${newItem.name}" (${newItem.fileStage}) and logged ${newVer.version}!`)
  }

  const handleCopy = (text: string, label: string) => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(text)
      showToast(`${label} copied to clipboard!`)
    }
  }

  return (
    <div className="space-y-5 animate-in fade-in duration-150">
      {/* 1. Cloud Storage & Digital Endpoints Card */}
      <div className="rounded-2xl border border-white/80 bg-white/85 p-5 sm:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.03)] backdrop-blur-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-blue-50 text-blue-600 grid place-items-center font-bold">
              <Cloud className="size-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#09245a] text-sm">
                {isDigital ? 'Digital Endpoints, Repositories & Server Clusters' : 'Kiddies Media Ministry Cloud Media Storage & Distribution Endpoints'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {isDigital
                  ? 'Live URLs, source code version control, and production API servers.'
                  : 'Master files securely stored in cloud vault and fetched for in-portal preview and download.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-700 border border-emerald-200">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{archive.serverStatus || 'Online'} • Cloud Vault Active</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {/* Website / Web Application (Only if present) */}
          {archive.websiteUrl && isDigital && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Live Web Application</span>
                  <Globe className="size-3.5 text-blue-600" />
                </div>
                <div className="font-bold text-slate-900 font-mono text-xs truncate">{archive.websiteUrl}</div>
                <div className="text-[11px] text-slate-500">Public ministry distribution & web application</div>
              </div>
              <div className="pt-2 flex items-center gap-2">
                <a
                  href={archive.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 bg-white border border-blue-200 rounded-lg px-2.5 py-1"
                >
                  <span>Visit Website</span>
                  <ExternalLink className="size-3" />
                </a>
                <button
                  onClick={() => handleCopy(archive.websiteUrl!, 'Website URL')}
                  className="p-1 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-800"
                  title="Copy URL"
                >
                  <Copy className="size-3" />
                </button>
              </div>
            </div>
          )}

          {/* Production Server / CDN Cluster */}
          {archive.serverUrl && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Cloud Storage CDN Cluster</span>
                  <Server className="size-3.5 text-emerald-600" />
                </div>
                <div className="font-bold text-slate-900 font-mono text-xs truncate">{archive.serverUrl}</div>
                <div className="text-[11px] text-slate-500">{archive.serverRegion || 'Global Cloud Storage Vault (Edge CDN)'}</div>
              </div>
              <div className="pt-2 flex items-center gap-2">
                <button
                  onClick={() => showToast(`Cloud Media Cluster: ${archive.serverUrl} is active with sub-30ms latency.`)}
                  className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-white border border-emerald-200 rounded-lg px-2.5 py-1"
                >
                  <Check className="size-3" />
                  <span>Check Cloud Status</span>
                </button>
                <button
                  onClick={() => handleCopy(archive.serverUrl!, 'Server URL')}
                  className="p-1 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-800"
                  title="Copy Server URL"
                >
                  <Copy className="size-3" />
                </button>
              </div>
            </div>
          )}

          {/* Source Code Git Repository (ONLY for Digital Platforms!) */}
          {isDigital && archive.repositoryUrl && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Git Source Repository</span>
                  <Code className="size-3.5 text-purple-600" />
                </div>
                <div className="font-bold text-slate-900 font-mono text-xs truncate">{archive.repositoryUrl}</div>
                <div className="text-[11px] text-purple-700 font-semibold">Branch: {archive.repositoryBranch || 'main'}</div>
              </div>
              <div className="pt-2 flex items-center gap-2">
                <a
                  href={archive.repositoryUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-[11px] font-bold text-purple-700 hover:text-purple-800 bg-white border border-purple-200 rounded-lg px-2.5 py-1"
                >
                  <span>Open Repo</span>
                  <ExternalLink className="size-3" />
                </a>
                <button
                  onClick={() => {
                    handleCopy(archive.cloneCommand || `git clone ${archive.repositoryUrl}.git`, 'Git clone command')
                    setCopiedClone(true)
                    setTimeout(() => setCopiedClone(false), 2000)
                  }}
                  className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg px-2 py-1 hover:bg-slate-100"
                >
                  {copiedClone ? <Check className="size-3 text-emerald-600" /> : <Terminal className="size-3 text-slate-500" />}
                  <span>{copiedClone ? 'Copied' : 'Clone'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Streaming Manifest Feed (For Video / Music / Events) */}
          {archive.streamUrl && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Cloud Stream Feed Manifest</span>
                  <Film className="size-3.5 text-blue-600" />
                </div>
                <div className="font-bold text-slate-900 font-mono text-xs truncate">{archive.streamUrl}</div>
                <div className="text-[11px] text-slate-500">HLS / DASH Master Cloud Feed</div>
              </div>
              <div className="pt-2 flex items-center gap-2">
                <button
                  onClick={() => handleCopy(archive.streamUrl!, 'Stream Manifest URL')}
                  className="flex items-center gap-1 text-[11px] font-bold text-blue-600 bg-white border border-blue-200 rounded-lg px-2.5 py-1"
                >
                  <Copy className="size-3" />
                  <span>Copy Stream Manifest</span>
                </button>
              </div>
            </div>
          )}

          {/* Mobile App Distribution (iOS & APK) */}
          {(archive.appStoreUrl || archive.apkDownloadUrl) && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Mobile App Distribution</span>
                  <Smartphone className="size-3.5 text-blue-600" />
                </div>
                <div className="font-bold text-slate-900 text-xs">iOS & Android Production Binaries</div>
                <div className="text-[11px] text-slate-500">Apple App Store & Direct Signed APK</div>
              </div>
              <div className="pt-2 flex flex-wrap items-center gap-2">
                {archive.appStoreUrl && (
                  <a
                    href={archive.appStoreUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-white border border-blue-200 rounded-lg px-2.5 py-1 hover:bg-blue-50 transition shadow-2xs"
                  >
                    <span>App Store</span>
                    <ExternalLink className="size-3" />
                  </a>
                )}
                {archive.apkDownloadUrl && (
                  <a
                    href={archive.apkDownloadUrl}
                    download="LovetoonsTv5.0.apk"
                    className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-white border border-emerald-200 rounded-lg px-2.5 py-1 hover:bg-emerald-50 transition shadow-2xs"
                  >
                    <Download className="size-3" />
                    <span>Download APK</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Cloud Storage Vault Specification */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Archive Location</span>
                <HardDrive className="size-3.5 text-amber-600" />
              </div>
              <div className="font-bold text-slate-900 text-xs truncate">{archive.archiveStorageLocation || 'Lovetoons Cloud Storage (S3)'}</div>
              <div className="text-[11px] text-slate-500">{archive.retentionPolicy || 'Permanent Ministry Archive'}</div>
            </div>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5">
                <ShieldCheck className="size-3" />
                <span>SHA-256 Verified Masters</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Archival Master Files, Editable Sources & Prompts Table */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-[#09245a] text-sm">Source Files, Editable Masters, Prompts &amp; Drafts ({filesWithStages.length})</h3>
            <p className="text-[11px] text-slate-500">
              Approved masters, editable project files (.blend/.psd/.aep), AI prompt configs, and review drafts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsAddFileOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3.5 py-2 text-xs font-bold text-blue-700 transition cursor-pointer"
            >
              <Plus className="size-3.5" />
              <span>Add Source / Version</span>
            </button>
            <button
              onClick={() => showToast(`All ${archive.files.length} archival master files fetched and packaged into ZIP.`)}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow-xs cursor-pointer"
            >
              <Download className="size-3.5" />
              <span>Download All (.ZIP)</span>
            </button>
          </div>
        </div>

        {/* File Stage Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...FILE_STAGES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStageFilter(st)}
              className={cn(
                'px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer',
                stageFilter === st
                  ? 'bg-[#09245a] text-white border-[#09245a]'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              )}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-3">File Name & Description</th>
                <th className="py-3 px-3">Stage / Version</th>
                <th className="py-3 px-3">Format / Type</th>
                <th className="py-3 px-3">Size</th>
                <th className="py-3 px-3">Integrity Checksum</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFiles.map((file) => (
                <tr key={file.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-3">
                    <div className="flex items-start gap-2.5">
                      <div className="size-8 rounded-lg bg-blue-50 text-blue-600 grid place-items-center shrink-0 font-bold text-[10px]">
                        {file.type === 'video' ? (
                          <Film className="size-4" />
                        ) : file.type === 'audio' ? (
                          <Music className="size-4" />
                        ) : file.type === 'code' ? (
                          <Code className="size-4" />
                        ) : file.type === '3d' ? (
                          <Layers className="size-4" />
                        ) : file.type === 'package' ? (
                          <Package className="size-4" />
                        ) : (
                          <FileText className="size-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-xs truncate max-w-sm" title={file.name}>
                          {file.name}
                        </div>
                        <div className="text-[11px] text-slate-500 line-clamp-1">{file.description}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-3">
                    <div className="flex flex-col items-start gap-1">
                      <span className={cn('rounded-md border px-2 py-0.5 font-semibold text-[10px]', getStageBadgeClass(file.fileStage))}>
                        {file.fileStage}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">{file.version}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-3">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 text-[11px]">
                      {file.format}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 font-mono font-bold text-slate-800 text-[11px]">
                    {file.size}
                  </td>

                  <td className="py-3.5 px-3 font-mono text-[10px] text-slate-400">
                    <button
                      onClick={() => handleCopy(file.checksum || 'sha256:7f83b1657ff19a4c', 'Checksum hash')}
                      className="hover:text-blue-600 flex items-center gap-1"
                      title="Click to copy SHA-256 Checksum"
                    >
                      <span>{file.checksum?.slice(0, 16) || 'sha256:7f83b1...'}</span>
                      <Copy className="size-2.5" />
                    </button>
                  </td>

                  <td className="py-3.5 px-3 text-right">
                    {file.downloadUrl ? (
                      <a
                        href={file.downloadUrl}
                        download={file.name}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition shadow-2xs"
                      >
                        <Download className="size-3" />
                        <span>Download</span>
                      </a>
                    ) : (
                      <button
                        onClick={() => showToast(`Downloading "${file.name}" (${file.size}) from Cloud Storage...`)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 transition shadow-2xs"
                      >
                        <Download className="size-3" />
                        <span>Download</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Version History & Release Log */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-xl bg-indigo-50 text-indigo-600 grid place-items-center">
              <GitCommit className="size-4" />
            </div>
            <div>
              <h3 className="font-bold text-[#09245a] text-sm">Version Control &amp; Release Changelog ({versionHistory.length})</h3>
              <p className="text-[11px] text-slate-500">Chronological preservation of approved masters, drafts, editable sources, and prompt snapshots.</p>
            </div>
          </div>
          <span className="font-mono text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-lg">
            Current: {asset.version || versionHistory[0]?.version || 'v1.0'}
          </span>
        </div>

        <div className="space-y-2">
          {versionHistory.map((ver) => (
            <div key={ver.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-bold text-slate-900">{ver.version}</span>
                  <span className={cn('rounded-md border px-2 py-0.5 font-semibold text-[10px]', getStageBadgeClass(ver.stage))}>
                    {ver.stage}
                  </span>
                  {ver.fileName && <span className="text-[11px] font-mono text-slate-500">{ver.fileName}</span>}
                </div>
                <p className="text-slate-700 text-[11px]">{ver.changelog}</p>
              </div>
              <div className="text-[10px] text-slate-400 sm:text-right shrink-0">
                <div className="font-semibold text-slate-600">{ver.updatedBy}</div>
                <div>{ver.updatedDate}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Source File / Version Modal */}
      {isAddFileOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddFileOpen(false)
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-bold text-[#09245a] text-sm">Deposit Source File / Log New Version</h4>
              <button type="button" onClick={() => setIsAddFileOpen(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="size-4" />
              </button>
            </div>
            <form onSubmit={handleAddFileAndVersion} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">File Name *</label>
                  <input
                    required
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    placeholder="e.g. Ep01_Project.blend or Prompts_v2.json"
                    className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">File Stage *</label>
                  <select
                    value={newFileStage}
                    onChange={(e) => setNewFileStage(e.target.value as ArchiveFileStage)}
                    className="h-9 w-full rounded-lg border border-slate-200 px-2 text-xs outline-none cursor-pointer"
                  >
                    {FILE_STAGES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">File Category</label>
                  <select
                    value={newFileType}
                    onChange={(e) => setNewFileType(e.target.value as ArchiveFileItem['type'])}
                    className="h-9 w-full rounded-lg border border-slate-200 px-2 text-xs outline-none cursor-pointer"
                  >
                    <option value="video">Video Master / Cut</option>
                    <option value="audio">Audio / Stems</option>
                    <option value="3d">3D Rig / Scene (.blend/.fbx)</option>
                    <option value="design">Design / Vector (.psd/.ai)</option>
                    <option value="document">Script / Prompt / PDF</option>
                    <option value="code">Source Code / Package</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Version Tag</label>
                  <input
                    value={newFileVersion}
                    onChange={(e) => setNewFileVersion(e.target.value)}
                    placeholder="e.g. v1.2"
                    className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Format</label>
                  <input
                    value={newFileFormat}
                    onChange={(e) => setNewFileFormat(e.target.value)}
                    placeholder="e.g. ProRes 422 / BLEND / JSON"
                    className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">File Size</label>
                  <input
                    value={newFileSize}
                    onChange={(e) => setNewFileSize(e.target.value)}
                    placeholder="e.g. 420 MB"
                    className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Version Changelog / Release Notes</label>
                <input
                  value={newChangelog}
                  onChange={(e) => setNewChangelog(e.target.value)}
                  placeholder="Describe what changed in this version or master..."
                  className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setIsAddFileOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 font-semibold text-slate-600 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 cursor-pointer">
                  Save File &amp; Log Version
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
