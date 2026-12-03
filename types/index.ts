export type UserRole = 'super_admin' | 'reviewer' | 'agency_admin' | 'unit_admin' | 'portal_admin'

export type UserSkill =
  | 'video_editor'
  | 'animation'
  | 'developer'
  | 'admin'
  | 'audio_producer'
  | 'writer'
  | 'designer'
  | 'legal_counsel'

export type Agency =
  | 'Lovetoons'
  | 'Publishing Agency'
  | 'Digital Agency'
  | 'Academy Agency'
  | 'Educational Agency'
  | (string & {})

// Backward-compatibility alias
export type OperationalUnit = Agency

export interface AssetContributor {
  id: string
  name: string
  role: string // e.g. 'Lead Animator', 'Scriptwriter', 'Voice Actor', 'Illustrator', 'Sound Producer', 'Curriculum Specialist', 'Software Developer'
  agency: Agency
  email?: string
  avatar?: string
  skills?: UserSkill[]
  contributionType?: 'Lead Author' | 'Core Creative' | 'Technical Specialist' | 'Contributing Artist' | 'Reviewer'
  joinedDate?: string
}

export interface UserProfile {
  id: string
  name: string
  email: string
  avatar: string
  initials: string
  role: UserRole
  roleLabel: string
  agency: Agency
  unit?: Agency // Backward-compatibility
  skills: UserSkill[]
  bio?: string
}

export type ProductionStatus =
  | 'In Production'
  | 'Discontinued'
  | 'Yet to Launch'

export type ReviewStatus =
  | 'Approved'
  | 'In Review'
  | 'Under Review'
  | 'Pending'
  | 'Requires Attention'
  | 'Draft'

export type AssetStatus = ProductionStatus | ReviewStatus

export type AssetThumbType =
  | 'tv_series'
  | 'brave_boy'
  | 'logo'
  | 'zobo'
  | 'book'
  | 'comics'
  | 'event'
  | 'character_tilly'
  | 'theme_song'
  | 'brand_guidelines'

export interface AssetEpisode {
  id: string
  episodeNumber: number
  title: string
  durationMinutes?: number
  synopsis?: string
  airDate?: string
  status?: 'In Production' | 'Mastered' | 'Approved' | 'Broadcast Ready'
  videoUrl?: string
  scriptRef?: string
}

export interface AssetDynamicAttributes {
  // TV & Animation
  episodesCount?: number
  episodes?: AssetEpisode[]
  durationMinutes?: number
  seasonNumber?: number
  aspectRatio?: '16:9' | '4:3' | '21:9'
  resolution?: '4K UHD' | '1080p Full HD' | '720p HD'
  audioMix?: 'Stereo 2.0' | 'Surround 5.1' | 'Dolby Atmos'
  targetAgeGroup?: '3-5 Years' | '6-9 Years' | '10-14 Years' | 'All Ages'
  videoMasterUrl?: string
  cloudStorageNotice?: string

  // Music & Audio
  audioFormat?: 'WAV (24-bit/48kHz)' | 'FLAC' | 'MP3 (320kbps)'
  bpm?: number
  keySignature?: string
  lyricsAuthor?: string
  producer?: string
  vocalist?: string
  isrcCode?: string
  audioMasterUrl?: string

  // Publishing / Books / Comics
  pageCount?: number
  isbn?: string
  formatType?: 'Illustrated Hardcover' | 'E-Book (EPUB/PDF)' | 'Comic Strip' | 'Audiobook'
  volumeNumber?: number
  illustrator?: string

  // Consumer Product / Merchandise
  sku?: string
  manufacturer?: string
  dimensions?: string
  safetyClearance?: boolean
  targetMarket?: string

  // Brand / Character
  trademarkClass?: string
  has3DRig?: boolean
  colorPalette?: string[]
  voiceActor?: string

  // Digital Platform / Games (URL, Git, Server as requested)
  liveUrl?: string
  gitRepoUrl?: string
  serverHost?: string
  techStack?: string
  stagingUrl?: string
  apiDocsUrl?: string
  platformTarget?: 'Web' | 'iOS' | 'Android' | 'Cross-Platform'
  engineVersion?: string
  repositoryUrl?: string

  // Event / Outreach
  eventDate?: string
  venueLocation?: string
  liveStreamUrl?: string

  // Official Schedule & Legal Filing Metadata
  scheduleNumber?: number
  officialStatus?: string
  attorneyGeneralSchedule?: string
  governanceClearance?: string
  archiveStorageNotice?: string
  [key: string]: any
}

export type ArchiveFileStage =
  | 'Approved Master'
  | 'Editable Source'
  | 'Prompt / AI Config'
  | 'Review Draft'
  | 'Final Version'

export interface ArchiveFileItem {
  id: string
  name: string
  format: string
  size: string
  type: 'video' | 'audio' | 'document' | '3d' | 'design' | 'code' | 'package'
  fileStage?: ArchiveFileStage
  version?: string
  updatedDate: string
  downloadUrl?: string
  description?: string
  checksum?: string
}

export interface AssetVersion {
  id: string
  version: string
  stage: ArchiveFileStage
  changelog: string
  updatedBy: string
  updatedDate: string
  fileName?: string
  checksum?: string
}

export interface AssetArchive {
  // Digital / Web / Code Repository Links
  websiteUrl?: string
  serverUrl?: string
  serverStatus?: 'Online' | 'Maintenance' | 'Degraded'
  serverRegion?: string
  repositoryUrl?: string
  repositoryBranch?: string
  cloneCommand?: string
  documentationUrl?: string
  apiEndpoint?: string
  streamUrl?: string
  appStoreUrl?: string
  playStoreUrl?: string
  apkDownloadUrl?: string
  
  // Archival Master Files & Storage
  primaryMasterFile?: string
  primaryMasterSize?: string
  masterFormat?: string
  archiveStorageLocation?: string
  retentionPolicy?: string
  files: ArchiveFileItem[]
}

export type ContentProvenance = 'Fully Custom' | 'AI Assisted' | 'Fully AI'

export type IPPriorityTier =
  | 'Tier 1 - Sovereign Flagship'
  | 'Tier 2 - Core Ministry'
  | 'Tier 3 - Supporting / Seasonal'
  | 'Tier 4 - Regional / Local'

export type AIScopeOfUse =
  | 'concept_art'
  | 'backgrounds'
  | 'voice_synthesis'
  | 'script_outline'
  | 'sound_effects'
  | 'final_animation'
  | 'promotional'

export interface AIDeclaration {
  isAIAssisted: boolean
  toolsUsed: string[]
  scopeOfUse: AIScopeOfUse[]
  humanContributionPercent: number // 0-100
  humanContributionDescription: string
  externalMaterialIntroduced: boolean
  externalMaterialNotes?: string
  promptsSummary?: string
  complianceSignoff: boolean
  declaredDate?: string
  declaredBy?: string
}

export type SourceMaterialType =
  | 'Original Creation'
  | 'Scripture Adaptation'
  | 'Ministry Publication Adaptation'
  | 'Derivative Work'
  | 'Historical / Traditional'

export interface SourceMaterialProvenance {
  sourceType: SourceMaterialType
  sourceTitle?: string
  originalAuthor?: string
  adaptationNotes?: string
  chainOfTitleNotes?: string
  scriptureReference?: string
}

export interface AssetData {
  id: string
  name: string
  type: string
  category: string
  categoryGroup: string
  subcategory: string
  agency: Agency
  unit?: Agency // Backward-compatibility
  creatorName?: string
  creatorRole?: string
  creatorSkill?: UserSkill
  contributors: AssetContributor[]
  productionStatus?: ProductionStatus
  reviewStatus?: ReviewStatus
  status: AssetStatus
  createdDate: string
  createdTime: string
  thumbType?: AssetThumbType
  posterUrl?: string
  rightsHolder: string
  owner?: string
  ownerCertificateRef?: string
  trademarkStatus?: 'Registered' | 'Pending Filing' | 'In Progress' | 'Unregistered'
  distributionLicense?: string
  productionLicensees?: string
  territory?: string
  territoryClearanceStatus?: 'Cleared Global' | 'Cleared Regional' | 'Pending Clearance' | 'Restricted' | 'Unassigned' | 'None'
  songWriter?: string
  songWriterProvenance?: ContentProvenance
  contentProvenance?: ContentProvenance
  description: string
  tags: string[]
  attributes?: AssetDynamicAttributes
  fileSize?: string
  version?: string
  versionHistory?: AssetVersion[]
  archive?: AssetArchive
  scheduleNumber?: number | string
  officialStatus?: string
  attorneyGeneralSchedule?: string
  governanceClearance?: string
  archiveStorageNotice?: string
  documents?: RightsDocument[]

  // Institutional Governance Extensions
  ipPriorityTier?: IPPriorityTier
  commercialPotentialScore?: number // 1 - 5 scale
  estimatedAudienceReach?: string
  aiDeclaration?: AIDeclaration
  sourceProvenance?: SourceMaterialProvenance
  unauthorisedReuseFlag?: {
    flagged: boolean
    notes?: string
    reportedBy?: string
    reportedDate?: string
  }
}

export type SubAssetHierarchy =
  | 'Product → Episodes'
  | 'Product → Volumes'
  | 'Product → Releases / Versions'
  | 'Product → Event Editions / Instances'
  | 'Versions'
  | 'nil'

export interface CategoryItem {
  id: string
  name: string
  description: string
  subcategoriesCount: number
  assetsCount: number
  status: 'Active' | 'Inactive'
  iconType: 'tv' | 'bible' | 'music' | 'edu' | 'character' | 'game' | 'event' | 'other'
  color: string
  subAssetStructure?: SubAssetHierarchy
  supportsEpisodes?: boolean
  subAssetType?: string
}

export interface SubcategoryItem {
  id: string
  name: string
  parentCategory: string
  assetsCount: number
  status: 'Active' | 'Inactive'
  iconType: 'tv' | 'bible' | 'music' | 'edu' | 'character' | 'game' | 'event' | 'other'
  color: string
}

export interface RightsDocument {
  id: string
  name: string
  size: string
  date: string
  type: 'PDF' | 'DOCX' | 'CERT' | 'LICENSE' | 'TALENT_RELEASE' | 'DEED' | 'VENDOR_CONTRACT' | 'PARENTAL_CONSENT' | string
  url?: string
  assigneeName?: string
  assigneeRole?: string
  targetScope?: 'individual' | 'asset'
  pillarKey?: GovernancePillarKey
  notes?: string
  // Expiration & Minor Safeguarding extensions
  expiryDate?: string
  isPerpetual?: boolean
  minorTalentAge?: number
  parentGuardianName?: string
  vendorContractType?: 'Animation Studio' | 'Freelance Talent NDA' | 'Music Studio' | 'Software Vendor' | 'Printing Press' | 'General Vendor' | string
}

export type GovernanceGateStatus = 'CLEARED' | 'IN_REVIEW' | 'PENDING' | 'EXEMPT' | 'FLAGGED'

export interface GovernanceCheckValue {
  status: GovernanceGateStatus
  notes?: string
  documentName?: string
  documentId?: string
  verifiedAt?: string
  verifiedBy?: string
}

export type GovernanceChecksMap = Record<string, boolean | GovernanceGateStatus | GovernanceCheckValue | any>

export interface RightsRecord {
  id: string
  assetId?: string
  name: string
  category: string
  categoryGroup?: string
  subcategory: string
  agency?: Agency
  unit?: Agency // Backward-compatibility
  contributors?: AssetContributor[]
  status: 'Cleared' | 'Review' | 'Pending' | 'Expired'
  thumbType: AssetThumbType
  description?: string
  governanceScore?: number
  documents?: RightsDocument[]
  governanceChecks?: GovernanceChecksMap

  // 1. Owner & Certificate
  owner: string // Esteemed Executive Minister (Super Admin)
  ownerCertificateRef?: string

  // 2. Trademark & Distribution License
  trademarkStatus?: 'Registered' | 'Pending Filing' | 'In Progress' | 'Unregistered'
  distributionLicense?: string

  // 3. Authorized Production Licensees
  productionLicensees?: string

  // 4. Territory License & Clearance
  territory?: string
  territoryClearanceStatus?: 'Cleared Global' | 'Cleared Regional' | 'Pending Clearance' | 'Restricted' | 'Unassigned' | 'None'

  // 5. Creation Provenance & Audio Songwriter
  contentProvenance?: ContentProvenance
  aiDeclaration?: AIDeclaration
  sourceProvenance?: SourceMaterialProvenance
  songWriter?: string
  songWriterProvenance?: ContentProvenance

  // Optional backward-compatibility fields
  rightsType?: string
  validity?: string
  term?: string
  exclusivity?: string
  licenceType?: string
  royaltyTerms?: string
}

export interface RelationshipItem {
  id: string
  sourceAssetId?: string
  sourceAsset: string
  sourceId: string
  sourceIconType: string
  relationshipType:
    | 'Used In'
    | 'Used By'
    | 'Applied To'
    | 'Appears In'
    | 'Distributed On'
    | 'Contains'
    | 'Related To'
    | 'Parent Of'
    | 'Derived From'
    | 'Soundtrack For'
    | 'Featured At'
  targetAssetId?: string
  targetAsset: string
  targetId: string
  targetIconType: string
  details: string
  createdDate: string
  createdTime: string
  category: string
}

export type ApprovalStatus = 'Pending' | 'Approved' | 'Declined' | 'Needs Feedback'

export interface ApprovalHistoryItem {
  stage: string
  author: string
  authorRole: string
  date: string
  status: string
  notes?: string
}

export interface ApprovalRequest {
  id: string
  assetId: string
  assetName: string
  category: string
  subcategory: string
  agency: Agency
  unit?: Agency // Backward-compatibility
  contributors?: AssetContributor[]
  requesterName: string
  requesterRole: string
  requesterSkill: UserSkill
  reviewerName: string
  stage: string
  currentStep: number
  totalSteps: number
  status: ApprovalStatus
  priority: 'Low' | 'Medium' | 'High' | 'Urgent'
  submittedDate: string
  submittedTime: string
  feedbackNotes?: string
  history: ApprovalHistoryItem[]
  documents?: RightsDocument[]
  rightsType?: string
  territory?: string
  term?: string
  exclusivity?: string
  licenceType?: string
  royaltyTerms?: string
  description?: string
  governanceScore?: number
  governanceChecks?: GovernanceChecksMap
}

export interface ActivityLog {
  id: string
  title: string
  subtitle: string
  time: string
  user: string
  agency?: string
  unit?: string // Backward-compatibility
  iconType: 'shield' | 'file' | 'check' | 'alert' | 'link' | 'user'
  color: string
  timestamp: number
  assetId?: string
  assetName?: string
  actionType?: 'CREATE' | 'UPDATE' | 'DELETE' | 'APPROVAL' | 'GOVERNANCE' | 'DOCUMENT' | 'STATUS_CHANGE' | 'RESET'
  details?: string
  meta?: {
    assetId?: string
    assetName?: string
    actionType?: string
    details?: string
  }
}

export type NotificationType = 'approval' | 'governance' | 'document' | 'asset' | 'activity'

export interface NotificationItem {
  id: string
  type: NotificationType
  title: string
  subtitle: string
  time: string
  timestamp: number
  read: boolean
  targetTab: string
  assetId?: string
  priority?: 'Low' | 'Medium' | 'High' | 'Urgent'
  badge?: string
  badgeColor?: string
  agency?: string
}

export type RiskTier = 'Low' | 'Medium' | 'High' | 'Critical'

export interface AssetRiskAssessment {
  level: RiskTier
  score: number // 0-100 scale (0 = zero risk / verified, 100 = critical exposure)
  category: 'Operational' | 'Chain of Title' | 'Pre-Launch' | 'Cleared' | 'Commercial & Product' | 'Archival & Dormancy' | string
  primaryVector: string
  remediationAction: string
  riskBadgeColor: string
  riskTextColor: string
  exposureSummary: string
  docCount?: number
  governanceScore?: number
}

export type GovernancePillarKey =
  | 'legal_owner'
  | 'trademark_license'
  | 'territory'
  | 'production_rights'
  | 'ai_provenance'

export interface GovernancePillarUpdatePayload {
  owner?: string
  ownerCertificateRef?: string
  trademarkStatus?: 'Registered' | 'Pending Filing' | 'In Progress' | 'Unregistered'
  distributionLicense?: string
  productionLicensees?: string
  territory?: string
  territoryClearanceStatus?: 'Cleared Global' | 'Cleared Regional' | 'Pending Clearance' | 'Restricted' | 'Unassigned' | 'None'
  contentProvenance?: ContentProvenance
  aiDeclaration?: AIDeclaration
  sourceProvenance?: SourceMaterialProvenance
  songWriter?: string
  songWriterProvenance?: ContentProvenance
  document?: RightsDocument
  documents?: RightsDocument[]
  notes?: string
  justification?: string
}

export type PortfolioAlertType =
  | 'missing_docs'
  | 'uncertain_ownership'
  | 'expiring_permission'
  | 'potential_duplication'
  | 'unauthorised_reuse'

export interface PortfolioAlert {
  id: string
  type: PortfolioAlertType
  severity: RiskTier
  assetId: string
  assetName: string
  agency: Agency
  title: string
  description: string
  actionLabel: string
}

export type OnboardingStatus = 'pending' | 'reviewed' | 'contacted' | 'approved' | 'declined'

export interface MinistryOnboardingRequest {
  id: string
  ministryName: string
  departmentName?: string
  contactPerson: string
  email: string
  phone?: string
  zoneRegion?: string
  categoryInterest?: string
  estimatedAssetsCount?: string
  intendedUsage?: string
  notes?: string
  status: OnboardingStatus
  adminNotes?: string
  submittedAt: string
  reviewedAt?: string
  reviewedBy?: string
  assignedCode?: string
  accessKey?: string
  portalLoginEmail?: string
  role?: string
}


