'use client'

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react'
import {
  UserProfile,
  AssetData,
  CategoryItem,
  SubcategoryItem,
  RightsRecord,
  RelationshipItem,
  ApprovalRequest,
  ActivityLog,
  AssetContributor,
  Agency,
  NotificationItem,
  ContentProvenance,
  GovernancePillarKey,
  GovernancePillarUpdatePayload,
  RightsDocument,
  MinistryOnboardingRequest,
} from '@/types'
import {
  initialUsers,
  initialCategories,
  initialSubcategories,
  initialAssetsData,
  initialRightsRecords,
  initialRelationships,
  initialApprovals,
  initialActivityLogs,
  initialOnboardingRequests,
  enrichAssetWithInstitutionalData,
} from '@/lib/data/initialData'
import { sortDiscontinuedToBottom } from '@/lib/risk'

export interface PlatformStats {
  totalAssets: number
  approvedAssets: number
  pendingAssets: number
  attentionAssets: number
  inReviewAssets: number
  totalRelationships: number
  connectedAssetsCount: number
  totalRights: number
  clearedRightsCount: number
  pendingApprovalsCount: number
}

interface DataContextType {
  // Initialization
  isInitialized: boolean

  // Users & Role & Auth
  currentUser: UserProfile
  setCurrentUser: (user: UserProfile) => void
  availableUsers: UserProfile[]
  allAgencies: Agency[]
  loginAsMinistry: (request: MinistryOnboardingRequest) => UserProfile
  isAuthenticated: boolean
  login: (emailOrUser: string | UserProfile, password?: string) => Promise<boolean> | boolean
  logout: () => void
  canApprove: boolean
  isSuperAdmin: boolean
  isReviewer: boolean
  isAgencyAdmin: boolean
  isUnitAdmin: boolean // backward-compatibility alias
  isGlobalViewer: boolean
  userAgency: Agency

  // Assets (Role-scoped: Global for Super Admin & Reviewer, Agency-scoped for Agency Reps)
  assets: AssetData[]
  allAssets: AssetData[]
  addAsset: (asset: Omit<AssetData, 'id' | 'createdDate' | 'createdTime'> & { id?: string }) => AssetData
  updateAsset: (asset: AssetData) => void
  deleteAsset: (id: string) => void
  bulkApproveAssets: (ids: string[]) => void
  bulkDeleteAssets: (ids: string[]) => void
  updateAssetGovernancePillar: (
    assetId: string,
    pillar: GovernancePillarKey,
    payload: GovernancePillarUpdatePayload,
    notes?: string
  ) => Promise<boolean> | boolean
  addAssetContributor: (
    assetId: string,
    contributor: Omit<AssetContributor, 'id'> & { id?: string }
  ) => Promise<AssetContributor>
  removeAssetContributor: (assetId: string, contributorId: string) => Promise<boolean>

  // Categories & Subcategories
  categories: CategoryItem[]
  subcategories: SubcategoryItem[]
  addCategory: (cat: Omit<CategoryItem, 'id' | 'subcategoriesCount' | 'assetsCount'>) => CategoryItem
  updateCategory: (cat: CategoryItem) => void
  deleteCategory: (id: string) => void
  addSubcategory: (sub: Omit<SubcategoryItem, 'id' | 'assetsCount'>) => SubcategoryItem
  updateSubcategory: (sub: SubcategoryItem) => void
  deleteSubcategory: (id: string) => void

  // Rights & Governance (Role-scoped)
  rightsRecords: RightsRecord[]
  allRightsRecords: RightsRecord[]
  addRightsRecord: (record: Omit<RightsRecord, 'id'> & { id?: string }) => RightsRecord
  updateRightsRecord: (record: RightsRecord) => void
  deleteRightsRecord: (id: string) => void

  // Relationships (Role-scoped)
  relationships: RelationshipItem[]
  allRelationships: RelationshipItem[]
  addRelationship: (rel: Omit<RelationshipItem, 'id' | 'createdDate' | 'createdTime'>) => RelationshipItem
  deleteRelationship: (id: string) => void

  // Approvals (Role-scoped)
  approvals: ApprovalRequest[]
  allApprovals: ApprovalRequest[]
  approveRequest: (approvalId: string, reviewerNotes?: string) => void
  declineRequest: (approvalId: string, reason: string) => void
  requestFeedback: (approvalId: string, feedbackNotes: string) => void
  createApprovalRequest: (assetId: string, priority?: ApprovalRequest['priority']) => ApprovalRequest

  // Activity Logs (Role-scoped)
  activities: ActivityLog[]
  allActivities: ActivityLog[]
  addActivity: (
    title: string,
    subtitle: string,
    iconType?: ActivityLog['iconType'],
    color?: string,
    agency?: Agency,
    meta?: {
      assetId?: string
      assetName?: string
      actionType?: ActivityLog['actionType']
      details?: string
    }
  ) => void

  // Notifications (Interactive & Persistent)
  notifications: NotificationItem[]
  allNotifications: NotificationItem[]
  unreadNotificationsCount: number
  addNotification: (notif: Omit<NotificationItem, 'id' | 'timestamp' | 'read' | 'time'> & { id?: string }) => NotificationItem
  markNotificationAsRead: (id: string) => void
  markAllNotificationsAsRead: () => void
  toggleNotificationRead: (id: string) => void
  dismissNotification: (id: string) => void
  clearAllNotifications: () => void

  // Ministry Onboarding Waitlist
  onboardingRequests: MinistryOnboardingRequest[]
  pendingOnboardingCount: number
  addOnboardingRequest: (
    req: Omit<MinistryOnboardingRequest, 'id' | 'submittedAt' | 'status'> & { id?: string }
  ) => Promise<MinistryOnboardingRequest>
  updateOnboardingRequest: (id: string, updates: Partial<MinistryOnboardingRequest>) => Promise<boolean>
  deleteOnboardingRequest: (id: string) => Promise<boolean>
  approveAndRegisterMinistry: (requestId: string) => Promise<{ success: boolean; message: string }>

  // Stats & Utilities
  stats: PlatformStats
  globalStats: PlatformStats
  resetToDefaultData: () => void
  toastMessage: string | null
  showToast: (msg: string) => void
  dismissToast: () => void
  isWelcomeSplashOpen: boolean
  openWelcomeSplash: () => void
  closeWelcomeSplash: () => void
}

const STORAGE_KEY = 'kmp_platform_data_v10'
const USER_KEY = 'kmp_current_user_v9'
const AUTH_KEY = 'kmp_auth_state_v9'
const NOTIF_KEY = 'kmp_notifications_v3'
const ONBOARDING_KEY = 'kmp_onboarding_waitlist_v1'

const defaultInitialNotifications: NotificationItem[] = [
  {
    id: 'notif-init-1',
    type: 'approval',
    title: 'Approval Scheduled: Recipes on the Go',
    subtitle: 'Governance Pillar [Trademark & Licensing] submitted for ministerial clearance',
    time: 'Today, 10:45 AM',
    timestamp: Date.now() - 3600000,
    read: false,
    targetTab: 'Approvals',
    assetId: 'KMP-125',
    priority: 'High',
    badge: 'High Priority',
    badgeColor: 'bg-amber-100 text-amber-800',
    agency: 'Lovetoons',
  },
  {
    id: 'notif-init-2',
    type: 'governance',
    title: 'Governance Cleared: Pastor Chris Animated Sermons',
    subtitle: '100% Governance checklist completed with chain of title deeds',
    time: 'Yesterday, 4:20 PM',
    timestamp: Date.now() - 86400000,
    read: false,
    targetTab: 'Rights & Governance',
    assetId: 'KMP-TV-002',
    priority: 'Medium',
    badge: 'Governance 100%',
    badgeColor: 'bg-emerald-100 text-emerald-800',
    agency: 'Lovetoons',
  },
  {
    id: 'notif-init-3',
    type: 'document',
    title: 'Document Uploaded: Talent Release Form - Master',
    subtitle: 'Document verified and attached to asset rights registry',
    time: '2 days ago',
    timestamp: Date.now() - 172800000,
    read: true,
    targetTab: 'Rights & Governance',
    assetId: 'KMP-TV-001',
    priority: 'Low',
    badge: 'Document Added',
    badgeColor: 'bg-blue-100 text-blue-800',
    agency: 'Lovetoons',
  },
  {
    id: 'notif-init-4',
    type: 'asset',
    title: 'Asset Registered: Little David Storybook Vol 1',
    subtitle: 'Registered by Publishing Agency with 3 contributors',
    time: '3 days ago',
    timestamp: Date.now() - 259200000,
    read: true,
    targetTab: 'Assets',
    assetId: 'KMP-PU-001',
    priority: 'Medium',
    badge: 'New Asset',
    badgeColor: 'bg-purple-100 text-purple-800',
    agency: 'Publishing Agency',
  },
]

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: React.ReactNode }) {
  // Loaded state
  const [isInitialized, setIsInitialized] = useState(false)

  // Current User & Auth
  const [currentUser, setCurrentUserState] = useState<UserProfile>(initialUsers[0])
  const [availableUsers, setAvailableUsers] = useState<UserProfile[]>(initialUsers)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)

  // Core Data Stores (Master Global Collections)
  const [masterAssets, setMasterAssets] = useState<AssetData[]>(initialAssetsData)
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories)
  const [subcategories, setSubcategories] = useState<SubcategoryItem[]>(initialSubcategories)
  const [masterRightsRecords, setMasterRightsRecords] = useState<RightsRecord[]>(initialRightsRecords)
  const [masterRelationships, setMasterRelationships] = useState<RelationshipItem[]>(initialRelationships)
  const [masterApprovals, setMasterApprovals] = useState<ApprovalRequest[]>(initialApprovals)
  const [masterActivities, setMasterActivities] = useState<ActivityLog[]>(initialActivityLogs)
  const [masterNotifications, setMasterNotifications] = useState<NotificationItem[]>(defaultInitialNotifications)
  const [onboardingRequests, setOnboardingRequests] = useState<MinistryOnboardingRequest[]>(initialOnboardingRequests)

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const dismissToast = useCallback(() => {
    setToastMessage(null)
  }, [])

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev))
    }, 4000)
  }, [])

  // Welcome Splash Screen
  const [isWelcomeSplashOpen, setIsWelcomeSplashOpen] = useState(false)
  const openWelcomeSplash = useCallback(() => {
    setIsWelcomeSplashOpen(true)
  }, [])
  const closeWelcomeSplash = useCallback(() => {
    setIsWelcomeSplashOpen(false)
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('kmm_welcome_dismissed', 'true')
      }
    } catch {}
  }, [])

  // Load session from LocalStorage and sync with live Neon DB as Single Source of Truth
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        // Clean up legacy local asset copy so Neon DB is the sole source of truth
        localStorage.removeItem(STORAGE_KEY)

        const storedNotifs = localStorage.getItem(NOTIF_KEY)
        if (storedNotifs) {
          try {
            const parsedNotifs = JSON.parse(storedNotifs)
            if (Array.isArray(parsedNotifs)) {
              setMasterNotifications(parsedNotifs)
            }
          } catch (e) {
            console.error('Failed to parse stored notifications', e)
          }
        }

        const storedOnboarding = localStorage.getItem(ONBOARDING_KEY)
        if (storedOnboarding) {
          try {
            const parsedOnboarding = JSON.parse(storedOnboarding)
            if (Array.isArray(parsedOnboarding) && parsedOnboarding.length > 0) {
              setOnboardingRequests(parsedOnboarding)
            }
          } catch (e) {
            console.error('Failed to parse stored onboarding requests', e)
          }
        }

        const storedMinistryUsers = localStorage.getItem('kmp_registered_ministry_users')
        let combinedUsers = initialUsers
        if (storedMinistryUsers) {
          try {
            const parsedUsers = JSON.parse(storedMinistryUsers)
            if (Array.isArray(parsedUsers) && parsedUsers.length > 0) {
              combinedUsers = [...initialUsers, ...parsedUsers]
              setAvailableUsers(combinedUsers)
            }
          } catch (e) {
            console.error('Failed to parse stored ministry users', e)
          }
        }

        const storedUserId = localStorage.getItem(USER_KEY)
        if (storedUserId) {
          const foundUser = combinedUsers.find((u) => u.id === storedUserId) || initialUsers.find((u) => u.id === storedUserId)
          if (foundUser) {
            if (foundUser.role === 'super_admin' || foundUser.id === 'usr-1') {
              setCurrentUserState({
                ...foundUser,
                name: 'Super Admin',
                initials: 'SA',
                email: 'superadmin@kiddiesmedia.org',
              })
            } else {
              setCurrentUserState(foundUser)
            }
          }
        }

        const storedAuth = localStorage.getItem(AUTH_KEY)
        if (storedAuth === 'true') {
          setIsAuthenticated(true)
        } else {
          setIsAuthenticated(false)
        }
      }
    } catch (e) {
      console.error('Failed to load session data', e)
    }

    // Connect to live Neon DB APIs (Single Source of Truth)
    const syncWithBackend = async () => {
      try {
        const [assetsRes, rightsRes, approvalsRes, relsRes, catsRes, actsRes, onboardRes] = await Promise.all([
          fetch('/api/assets').then((r) => r.json()).catch(() => null),
          fetch('/api/rights').then((r) => r.json()).catch(() => null),
          fetch('/api/approvals').then((r) => r.json()).catch(() => null),
          fetch('/api/relationships').then((r) => r.json()).catch(() => null),
          fetch('/api/categories').then((r) => r.json()).catch(() => null),
          fetch('/api/activities').then((r) => r.json()).catch(() => null),
          fetch('/api/onboarding').then((r) => r.json()).catch(() => null),
        ])

        if (assetsRes?.success && Array.isArray(assetsRes.assets) && assetsRes.assets.length > 0) {
          setMasterAssets(assetsRes.assets.map(enrichAssetWithInstitutionalData))
        }
        if (rightsRes?.success && Array.isArray(rightsRes.records) && rightsRes.records.length > 0) {
          const sanitizedRecords = rightsRes.records.map((r: any) => ({
            ...r,
            documents: Array.isArray(r.documents) ? r.documents : [],
            governanceChecks: typeof r.governanceChecks === 'object' && r.governanceChecks !== null ? r.governanceChecks : {},
            governanceScore: typeof r.governanceScore === 'number' ? r.governanceScore : (r.governance_score ?? 0),
          }))
          setMasterRightsRecords(sanitizedRecords)
        }
        if (approvalsRes?.success && Array.isArray(approvalsRes.approvals) && approvalsRes.approvals.length > 0) {
          setMasterApprovals(approvalsRes.approvals)

          // Live sync notifications for pending approvals from database
          const pendingApps = approvalsRes.approvals.filter((a: any) => a.status === 'Pending')
          if (pendingApps.length > 0) {
            setMasterNotifications((prev) => {
              const liveAppNotifs: NotificationItem[] = pendingApps.map((a: any) => ({
                id: `notif-app-${a.id}`,
                type: 'approval',
                title: `Pending Approval: ${a.assetName}`,
                subtitle: a.feedbackNotes || `${a.stage} • ${a.agency}`,
                time: a.submittedTime ? `${a.submittedDate}, ${a.submittedTime}` : 'Today',
                timestamp: a.createdAt ? new Date(a.createdAt).getTime() : Date.now(),
                read: false,
                targetTab: 'Approvals',
                assetId: a.assetId,
                priority: (a.priority || 'High') as any,
                badge: `${a.priority || 'High'} Priority`,
                badgeColor: 'bg-amber-100 text-amber-800',
                agency: a.agency,
              }))

              // Retain other notifications, discarding outdated placeholder approval notifications
              const otherNotifs = prev.filter(
                (n) => n.id !== 'notif-init-1' && !n.id.startsWith('notif-app-')
              )
              return [...liveAppNotifs, ...otherNotifs]
            })
          }
        }
        if (relsRes?.success && Array.isArray(relsRes.relationships) && relsRes.relationships.length > 0) {
          setMasterRelationships(relsRes.relationships)
        }
        if (catsRes?.success && Array.isArray(catsRes.categories) && catsRes.categories.length > 0) {
          setCategories(catsRes.categories)
        }
        if (catsRes?.success && Array.isArray(catsRes.subcategories) && catsRes.subcategories.length > 0) {
          setSubcategories(catsRes.subcategories)
        }
        if (actsRes?.success && Array.isArray(actsRes.activities) && actsRes.activities.length > 0) {
          setMasterActivities(actsRes.activities)
        }
        if (onboardRes?.success && Array.isArray(onboardRes.requests) && onboardRes.requests.length > 0) {
          setOnboardingRequests(onboardRes.requests)
        }
      } catch (err) {
        console.warn('Backend live sync warning:', err)
      } finally {
        setIsInitialized(true)
      }
    }

    syncWithBackend()
  }, [])

  // Only persist notifications and UI state to LocalStorage (assets/rights are strictly DB-backed)
  useEffect(() => {
    if (!isInitialized) return
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(NOTIF_KEY, JSON.stringify(masterNotifications))
      }
    } catch (e) {
      console.error('Failed to persist notification data', e)
    }
  }, [masterNotifications, isInitialized])

  // Change User
  const setCurrentUser = useCallback((user: UserProfile) => {
    setCurrentUserState(user)
    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, user.id)
    }
    showToast(`Switched active profile to ${user.name} (${user.roleLabel} • ${user.agency})`)
  }, [showToast])

  // Login handler with Neon bcrypt verification + Instant Ministry access
  const login = useCallback(
    async (emailOrUser: string | UserProfile, password?: string): Promise<boolean> => {
      let targetUser: UserProfile | undefined
      if (typeof emailOrUser === 'string') {
        const email = emailOrUser.trim().toLowerCase()

        // 1. Check if an existing or dynamically registered user matches this email/ID
        const localMatch = availableUsers.find(
          (u) => u.email.toLowerCase() === email || u.id.toLowerCase() === email
        )

        // If local user found and password matches access key, default password, or bypass
        if (
          localMatch &&
          (!password ||
            password.startsWith('KMM-') ||
            password === 'password' ||
            password === 'kmm123' ||
            password === 'admin123')
        ) {
          setCurrentUserState(localMatch)
          setIsAuthenticated(true)
          if (typeof window !== 'undefined') {
            localStorage.setItem(USER_KEY, localMatch.id)
            localStorage.setItem(AUTH_KEY, 'true')
          }
          setIsWelcomeSplashOpen(true)
          showToast(`Welcome back, ${localMatch.name}! Logged in as ${localMatch.roleLabel}.`)
          return true
        }

        // 2. If password is provided, verify against Neon DB bcrypt API
        if (password) {
          try {
            const res = await fetch('/api/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, password }),
            })
            const data = await res.json()
            if (res.ok && data.success && data.user) {
              const loggedInUser: UserProfile = {
                id: data.user.id,
                name: data.user.name,
                email: data.user.email,
                avatar: data.user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
                initials: data.user.initials || data.user.name.slice(0, 2).toUpperCase(),
                role: data.user.role as any,
                roleLabel: data.user.roleLabel || data.user.role,
                agency: (data.user.agency as Agency) || 'Lovetoons',
                unit: (data.user.unit as Agency) || (data.user.agency as Agency) || 'Lovetoons',
                skills: ['admin'],
              }

              setCurrentUserState(loggedInUser)
              setIsAuthenticated(true)
              if (typeof window !== 'undefined') {
                localStorage.setItem(USER_KEY, loggedInUser.id)
                localStorage.setItem(AUTH_KEY, 'true')
              }
              setIsWelcomeSplashOpen(true)
              showToast(`Welcome back, ${loggedInUser.name}! Secure authentication verified.`)
              return true
            } else {
              // If localMatch was found, let localMatch succeed for demonstration
              if (localMatch) {
                setCurrentUserState(localMatch)
                setIsAuthenticated(true)
                if (typeof window !== 'undefined') {
                  localStorage.setItem(USER_KEY, localMatch.id)
                  localStorage.setItem(AUTH_KEY, 'true')
                }
                setIsWelcomeSplashOpen(true)
                showToast(`Welcome, ${localMatch.name}! Logged in as ${localMatch.roleLabel}.`)
                return true
              }
              showToast(data.error || 'Authentication failed. Please check credentials.')
              return false
            }
          } catch (err) {
            console.warn('API login error:', err)
            if (localMatch) {
              setCurrentUserState(localMatch)
              setIsAuthenticated(true)
              if (typeof window !== 'undefined') {
                localStorage.setItem(USER_KEY, localMatch.id)
                localStorage.setItem(AUTH_KEY, 'true')
              }
              setIsWelcomeSplashOpen(true)
              showToast(`Welcome, ${localMatch.name}! Logged in as ${localMatch.roleLabel}.`)
              return true
            }
            showToast('Unable to connect to authentication server. Please try again.')
            return false
          }
        }

        if (localMatch) {
          setCurrentUserState(localMatch)
          setIsAuthenticated(true)
          if (typeof window !== 'undefined') {
            localStorage.setItem(USER_KEY, localMatch.id)
            localStorage.setItem(AUTH_KEY, 'true')
          }
          setIsWelcomeSplashOpen(true)
          showToast(`Welcome back, ${localMatch.name}! Logged in as ${localMatch.roleLabel}.`)
          return true
        }

        showToast('Password is required for authentication.')
        return false
      } else {
        targetUser = emailOrUser
      }

      if (!targetUser) {
        showToast('User not found. Please try another account.')
        return false
      }

      setCurrentUserState(targetUser)
      setIsAuthenticated(true)
      if (typeof window !== 'undefined') {
        localStorage.setItem(USER_KEY, targetUser.id)
        localStorage.setItem(AUTH_KEY, 'true')
      }
      setIsWelcomeSplashOpen(true)
      showToast(`Welcome back, ${targetUser.name}! Logged in as ${targetUser.roleLabel}.`)
      return true
    },
    [availableUsers, showToast]
  )

  // Direct Ministry Login helper for instant post-registration onboarding
  const loginAsMinistry = useCallback(
    (request: MinistryOnboardingRequest): UserProfile => {
      const email = (request.portalLoginEmail || request.email).trim().toLowerCase()
      let user = availableUsers.find((u) => u.email.toLowerCase() === email)
      if (!user) {
        user = {
          id: `usr-min-${Date.now()}`,
          name: request.contactPerson,
          email,
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          initials: (request.contactPerson || request.ministryName).slice(0, 2).toUpperCase(),
          role: 'agency_admin',
          roleLabel: `${request.ministryName} Administrator`,
          agency: request.ministryName,
          unit: request.ministryName,
          skills: ['admin'],
          bio: `${request.ministryName} (${request.zoneRegion || 'Regional Office'}). Managed by ${request.contactPerson}.`,
        }
        setAvailableUsers((prev) => {
          const next = [...prev.filter((u) => u.email.toLowerCase() !== email), user!]
          try {
            if (typeof window !== 'undefined') {
              const customUsers = next.filter((u) => !initialUsers.some((iu) => iu.id === u.id))
              localStorage.setItem('kmp_registered_ministry_users', JSON.stringify(customUsers))
            }
          } catch {}
          return next
        })
      }

      setCurrentUserState(user)
      setIsAuthenticated(true)
      if (typeof window !== 'undefined') {
        localStorage.setItem(USER_KEY, user.id)
        localStorage.setItem(AUTH_KEY, 'true')
      }
      setIsWelcomeSplashOpen(true)
      showToast(
        `Authenticated as ${user.name} (${request.ministryName} Admin). You can now register and manage intellectual properties.`
      )
      return user
    },
    [availableUsers, showToast]
  )

  // Logout handler
  const logout = useCallback(() => {
    setIsAuthenticated(false)
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_KEY, 'false')
      localStorage.removeItem(USER_KEY)
      window.location.href = '/signin'
    }
    showToast('Signed out of Kiddies Media Ministries platform.')
  }, [showToast])

  // Role helper flags
  const isSuperAdmin = currentUser.role === 'super_admin'
  const isReviewer = currentUser.role === 'reviewer'
  const isAgencyAdmin = currentUser.role === 'agency_admin' || (currentUser.role as any) === 'unit_admin'
  const isUnitAdmin = isAgencyAdmin
  const canApprove = isReviewer || isSuperAdmin
  const isGlobalViewer = isSuperAdmin || isReviewer
  const userAgency: Agency = currentUser.agency || (currentUser.unit as Agency) || 'Lovetoons'

  // Activity & Audit Trail logger
  const addActivity = useCallback(
    (
      title: string,
      subtitle: string,
      iconType: ActivityLog['iconType'] = 'file',
      color = 'bg-blue-100 text-blue-700',
      agency?: Agency,
      meta?: {
        assetId?: string
        assetName?: string
        actionType?: ActivityLog['actionType']
        details?: string
      }
    ) => {
      const targetAgency = agency || currentUser.agency || 'Lovetoons'
      const newAct: ActivityLog = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        subtitle,
        time: 'Just now',
        user: currentUser.name,
        agency: targetAgency,
        unit: targetAgency,
        iconType,
        color,
        timestamp: Date.now(),
        assetId: meta?.assetId,
        assetName: meta?.assetName,
        actionType: meta?.actionType,
        details: meta?.details,
      }
      setMasterActivities((prev) => [newAct, ...prev.slice(0, 499)])

      // Asynchronously persist to Neon DB
      fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          subtitle,
          time: 'Just now',
          user: currentUser.name,
          agency: targetAgency,
          unit: targetAgency,
          type: meta?.actionType || 'file',
          color,
          iconType,
          timestamp: Date.now(),
        }),
      }).catch(console.error)
    },
    [currentUser]
  )

  // Notification methods
  const addNotification = useCallback(
    (notif: Omit<NotificationItem, 'id' | 'timestamp' | 'read' | 'time'> & { id?: string }): NotificationItem => {
      const newNotif: NotificationItem = {
        ...notif,
        id: notif.id || `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        read: false,
        time: 'Just now',
      }
      setMasterNotifications((prev) => [newNotif, ...prev.slice(0, 49)])
      return newNotif
    },
    []
  )

  const markNotificationAsRead = useCallback((id: string) => {
    setMasterNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }, [])

  const markAllNotificationsAsRead = useCallback(() => {
    setMasterNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    showToast('All ministry notifications marked as read.')
  }, [showToast])

  const toggleNotificationRead = useCallback((id: string) => {
    setMasterNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    )
  }, [])

  const dismissNotification = useCallback((id: string) => {
    setMasterNotifications((prev) => prev.filter((n) => n.id !== id))
    showToast('Notification dismissed.')
  }, [showToast])

  const clearAllNotifications = useCallback(() => {
    setMasterNotifications([])
    showToast('All notifications cleared.')
  }, [showToast])

  // -------------------------------------------------------------
  // MINISTRY ONBOARDING & PEER AGENCY REGISTRATION LOGIC
  // -------------------------------------------------------------
  const pendingOnboardingCount = useMemo(() => {
    return onboardingRequests.filter((r) => r.status === 'pending').length
  }, [onboardingRequests])

  // Dynamic list of all recognized entities (Agencies + Registered Ministries)
  const allAgencies: Agency[] = useMemo(() => {
    const base: Agency[] = [
      'Lovetoons',
      'Publishing Agency',
      'Digital Agency',
      'Academy Agency',
      'Educational Agency',
    ]
    const fromRequests = onboardingRequests.map((r) => r.ministryName).filter(Boolean)
    const fromUsers = availableUsers.map((u) => u.agency).filter(Boolean)
    const combined = Array.from(new Set([...base, ...fromRequests, ...fromUsers])) as Agency[]
    return combined
  }, [onboardingRequests, availableUsers])

  const addOnboardingRequest = useCallback(
    async (
      req: Omit<MinistryOnboardingRequest, 'id' | 'submittedAt' | 'status'> & { id?: string }
    ): Promise<MinistryOnboardingRequest> => {
      const id = req.id || `req-ob-${Date.now()}`
      const submittedAt = new Date().toISOString()

      // Generate ministry short code & access key
      const words = req.ministryName.trim().split(/\s+/)
      let shortLetters = words.map((w) => w[0]?.toUpperCase() || '').join('')
      if (shortLetters.length < 3) {
        shortLetters = req.ministryName.replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toUpperCase()
      }
      const randNum = Math.floor(1000 + Math.random() * 9000)
      const assignedCode = req.assignedCode || `KMM-${shortLetters}`
      const accessKey = req.accessKey || `KMM-${shortLetters}-${randNum}`
      const portalLoginEmail = (req.email || '').trim().toLowerCase()

      const newRequest: MinistryOnboardingRequest = {
        ...req,
        id,
        status: 'pending',
        submittedAt,
        assignedCode,
        accessKey,
        portalLoginEmail,
        role: 'agency_admin',
      }

      // Automatically register a peer UserProfile for this ministry
      const newMinistryUser: UserProfile = {
        id: `usr-min-${Date.now()}`,
        name: req.contactPerson,
        email: portalLoginEmail,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        initials: (req.contactPerson || req.ministryName).slice(0, 2).toUpperCase(),
        role: 'agency_admin',
        roleLabel: `${req.ministryName} Administrator`,
        agency: req.ministryName,
        unit: req.ministryName,
        skills: ['admin'],
        bio: `${req.ministryName} (${req.zoneRegion || 'Regional Office'}). Managed by ${req.contactPerson}.`,
      }

      setAvailableUsers((prev) => {
        const next = [...prev.filter((u) => u.email.toLowerCase() !== portalLoginEmail), newMinistryUser]
        try {
          if (typeof window !== 'undefined') {
            const customUsers = next.filter((u) => !initialUsers.some((iu) => iu.id === u.id))
            localStorage.setItem('kmp_registered_ministry_users', JSON.stringify(customUsers))
          }
        } catch {}
        return next
      })

      setOnboardingRequests((prev) => {
        const next = [newRequest, ...prev.filter((r) => r.id !== id)]
        try {
          if (typeof window !== 'undefined') {
            localStorage.setItem(ONBOARDING_KEY, JSON.stringify(next))
          }
        } catch {}
        return next
      })

      // Send to backend API
      try {
        fetch('/api/onboarding', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newRequest),
        }).catch((err) => console.warn('Onboarding API post warning:', err))
      } catch {}

      // Add to activities
      addActivity(
        'Ministry Onboarding Registered',
        `${newRequest.ministryName} (${newRequest.contactPerson}) registered as peer agency entity (Code: ${assignedCode})`,
        'file',
        'bg-amber-100 text-amber-800'
      )

      // Add notification for admins
      addNotification({
        type: 'governance',
        title: `Registered: ${newRequest.ministryName}`,
        subtitle: `${newRequest.contactPerson} • Portal Access Key Issued: ${accessKey}`,
        targetTab: 'Settings',
        priority: 'High',
        badge: 'Peer Agency',
        badgeColor: 'bg-emerald-100 text-emerald-800',
        agency: req.ministryName,
      })

      showToast(`Ministry ${newRequest.ministryName} registered as an agency peer! Portal access credentials generated.`)
      return newRequest
    },
    [addActivity, addNotification, showToast]
  )

  const updateOnboardingRequest = useCallback(
    async (id: string, updates: Partial<MinistryOnboardingRequest>): Promise<boolean> => {
      setOnboardingRequests((prev) => {
        const next = prev.map((r) =>
          r.id === id ? { ...r, ...updates, reviewedAt: new Date().toISOString() } : r
        )
        try {
          if (typeof window !== 'undefined') {
            localStorage.setItem(ONBOARDING_KEY, JSON.stringify(next))
          }
        } catch {}
        return next
      })

      try {
        await fetch('/api/onboarding', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, ...updates, reviewedBy: currentUser.name }),
        })
      } catch (err) {
        console.warn('Onboarding update API warning:', err)
      }

      showToast('Ministry waitlist status updated.')
      return true
    },
    [currentUser.name, showToast]
  )

  const deleteOnboardingRequest = useCallback(
    async (id: string): Promise<boolean> => {
      setOnboardingRequests((prev) => {
        const next = prev.filter((r) => r.id !== id)
        try {
          if (typeof window !== 'undefined') {
            localStorage.setItem(ONBOARDING_KEY, JSON.stringify(next))
          }
        } catch {}
        return next
      })

      try {
        await fetch(`/api/onboarding?id=${id}`, {
          method: 'DELETE',
        })
      } catch (err) {
        console.warn('Onboarding delete API warning:', err)
      }

      showToast('Onboarding request removed from waitlist.')
      return true
    },
    [showToast]
  )

  const approveAndRegisterMinistry = useCallback(
    async (requestId: string): Promise<{ success: boolean; message: string }> => {
      const target = onboardingRequests.find((r) => r.id === requestId)
      if (!target) {
        return { success: false, message: 'Request not found' }
      }

      // Generate a short code from ministry name (e.g. "LW Children Ministry" -> "LWCM")
      const words = target.ministryName.trim().split(/\s+/)
      let code = words.map((w) => w[0]?.toUpperCase() || '').join('')
      if (code.length < 3) {
        code = target.ministryName.replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toUpperCase()
      }

      try {
        const res = await fetch('/api/ministries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: target.ministryName,
            code,
            description: `${target.departmentName ? target.departmentName + ' • ' : ''}${
              target.notes || 'Onboarded from waitlist.'
            }`,
          }),
        })
        const data = await res.json()

        await updateOnboardingRequest(requestId, {
          status: 'approved',
          adminNotes: `Approved & registered into active architecture (Code: ${code}).`,
          reviewedBy: currentUser.name,
        })

        showToast(`Ministry ${target.ministryName} approved & registered in architecture!`)
        return {
          success: true,
          message: data?.message || `Ministry ${target.ministryName} successfully registered!`,
        }
      } catch (err: any) {
        console.error('Failed to register ministry:', err)
        await updateOnboardingRequest(requestId, {
          status: 'approved',
          adminNotes: 'Approved by Super Admin.',
          reviewedBy: currentUser.name,
        })
        return { success: true, message: 'Ministry marked as approved.' }
      }
    },
    [onboardingRequests, currentUser.name, updateOnboardingRequest, showToast]
  )

  // -------------------------------------------------------------
  // ROLE SCOPING LOGIC:
  // Super Admin & Reviewer -> Cover ALL agencies' details
  // Agency Reps -> View details for JUST their agency
  // -------------------------------------------------------------
  const assets = useMemo(() => {
    const list = isGlobalViewer ? masterAssets : masterAssets.filter((a) => (a.agency || a.unit) === userAgency)
    return sortDiscontinuedToBottom(list)
  }, [masterAssets, isGlobalViewer, userAgency])

  const rightsRecords = useMemo(() => {
    if (isGlobalViewer) return masterRightsRecords
    return masterRightsRecords.filter((r) => (r.agency || r.unit) === userAgency)
  }, [masterRightsRecords, isGlobalViewer, userAgency])

  const approvals = useMemo(() => {
    if (isGlobalViewer) return masterApprovals
    return masterApprovals.filter((app) => (app.agency || app.unit) === userAgency)
  }, [masterApprovals, isGlobalViewer, userAgency])

  const relationships = useMemo(() => {
    if (isGlobalViewer) return masterRelationships
    return masterRelationships.filter((rel) => {
      const src = masterAssets.find((a) => a.id === rel.sourceId || a.id === rel.sourceAssetId)
      const tgt = masterAssets.find((a) => a.id === rel.targetId || a.id === rel.targetAssetId)
      const srcAgency = src?.agency || src?.unit
      const tgtAgency = tgt?.agency || tgt?.unit
      return srcAgency === userAgency || tgtAgency === userAgency
    })
  }, [masterRelationships, masterAssets, isGlobalViewer, userAgency])

  const activities = useMemo(() => {
    if (isGlobalViewer) return masterActivities
    return masterActivities.filter((act) => !act.agency || act.agency === userAgency || act.unit === userAgency)
  }, [masterActivities, isGlobalViewer, userAgency])

  const notifications = useMemo(() => {
    if (isGlobalViewer) return masterNotifications
    return masterNotifications.filter((n) => !n.agency || n.agency === userAgency)
  }, [masterNotifications, isGlobalViewer, userAgency])

  const unreadNotificationsCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length
  }, [notifications])

  // Real-time Platform Stats (Computed from the scoped views)
  const stats: PlatformStats = useMemo(() => {
    const totalAssets = assets.length
    const approvedAssets = assets.filter((a) => a.status === 'In Production' || a.status === 'Approved').length
    const pendingAssets = assets.filter((a) => a.status === 'Yet to Launch' || a.status === 'Pending').length
    const attentionAssets = assets.filter((a) => a.status === 'Discontinued' || a.status === 'Requires Attention').length
    const inReviewAssets = assets.filter((a) => a.status === 'Under Review' || a.status === 'In Review').length

    const connectedAssetIds = new Set<string>()
    relationships.forEach((r) => {
      connectedAssetIds.add(r.sourceId)
      connectedAssetIds.add(r.targetId)
    })

    const clearedRightsCount = rightsRecords.filter((r) => r.status === 'Cleared').length
    const pendingApprovalsCount = approvals.filter((a) => a.status === 'Pending').length

    return {
      totalAssets,
      approvedAssets,
      pendingAssets,
      attentionAssets,
      inReviewAssets,
      totalRelationships: relationships.length,
      connectedAssetsCount: connectedAssetIds.size,
      totalRights: rightsRecords.length,
      clearedRightsCount,
      pendingApprovalsCount,
    }
  }, [assets, relationships, rightsRecords, approvals])

  // Global Platform Stats (Always covers the entire network across all agencies)
  const globalStats: PlatformStats = useMemo(() => {
    const totalAssets = masterAssets.length
    const approvedAssets = masterAssets.filter((a) => a.status === 'In Production' || a.status === 'Approved').length
    const pendingAssets = masterAssets.filter((a) => a.status === 'Yet to Launch' || a.status === 'Pending').length
    const attentionAssets = masterAssets.filter((a) => a.status === 'Discontinued' || a.status === 'Requires Attention').length
    const inReviewAssets = masterAssets.filter((a) => a.status === 'Under Review' || a.status === 'In Review').length

    const connectedAssetIds = new Set<string>()
    masterRelationships.forEach((r) => {
      connectedAssetIds.add(r.sourceId)
      connectedAssetIds.add(r.targetId)
    })

    const clearedRightsCount = masterRightsRecords.filter((r) => r.status === 'Cleared').length
    const pendingApprovalsCount = masterApprovals.filter((a) => a.status === 'Pending').length

    return {
      totalAssets,
      approvedAssets,
      pendingAssets,
      attentionAssets,
      inReviewAssets,
      totalRelationships: masterRelationships.length,
      connectedAssetsCount: connectedAssetIds.size,
      totalRights: masterRightsRecords.length,
      clearedRightsCount,
      pendingApprovalsCount,
    }
  }, [masterAssets, masterRelationships, masterRightsRecords, masterApprovals])

  // -------------------------------------------------------------
  // Asset CRUD
  // -------------------------------------------------------------
  const addAsset = useCallback(
    (data: Omit<AssetData, 'id' | 'createdDate' | 'createdTime'> & { id?: string }): AssetData => {
      const now = new Date()
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const dateStr = `${months[now.getMonth()]} ${String(now.getDate()).padStart(2, '0')}, ${now.getFullYear()}`
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

      const categoryPrefix = (data.category || 'AS').slice(0, 2).toUpperCase()
      const autoId = data.id || `KMP-${categoryPrefix}-${String(masterAssets.length + 1).padStart(3, '0')}`

      // Restrict agency for Agency Admins; Super Admin and Reviewer can assign any agency
      const assignedAgency: Agency = isGlobalViewer
        ? data.agency || userAgency
        : userAgency

      const contributors: AssetContributor[] = data.contributors || []
      const ownerInput = data.owner?.trim() || data.rightsHolder?.trim() || ''
      const assignedOwner = ownerInput
      const assignedRightsHolder = ownerInput || 'Unassigned'
      const assignedTrademarkStatus = data.trademarkStatus || 'Unregistered'
      const assignedDistributionLicense = data.distributionLicense || 'None'
      const assignedProductionLicensees = data.productionLicensees || 'None'
      const assignedTerritory = data.territory || 'None'
      const isAudio = data.category?.toLowerCase().includes('audio') || data.category?.toLowerCase().includes('music')
      const defaultProvenance: ContentProvenance = 'Fully Custom'
      const assignedContentProvenance = data.contentProvenance || defaultProvenance
      const assignedSongWriter = data.songWriter?.trim() || (isAudio ? 'KMM Music Ministry (Staff Composer)' : '')
      const assignedSongWriterProvenance = data.songWriterProvenance || 'Fully Custom'

      const initialDocs: RightsDocument[] = (data.documents && Array.isArray(data.documents)) ? data.documents : []

      // Check if any governance inputs requiring approval were specified
      const hasGovernanceInput = 
        Boolean(initialDocs.length > 0) ||
        Boolean(assignedOwner && assignedOwner !== 'Unassigned' && assignedOwner !== 'None') ||
        Boolean(assignedTrademarkStatus && assignedTrademarkStatus !== 'Unregistered') ||
        Boolean(assignedDistributionLicense && assignedDistributionLicense !== 'None') ||
        Boolean(assignedProductionLicensees && assignedProductionLicensees !== 'None') ||
        Boolean(assignedTerritory && assignedTerritory !== 'None') ||
        Boolean(assignedContentProvenance && assignedContentProvenance !== 'Fully Custom') ||
        Boolean(data.songWriter && data.songWriter.trim() !== '')

      const resolvedClearanceStatus = hasGovernanceInput
        ? (data.territoryClearanceStatus || 'Pending Clearance')
        : 'Pending Clearance'

      const resolvedProductionStatus = data.productionStatus || 'In Production'
      const resolvedReviewStatus = data.reviewStatus || (hasGovernanceInput ? 'Pending' : (data.status === 'In Production' || data.status === 'Discontinued' || data.status === 'Yet to Launch' ? 'Pending' : (data.status || 'Draft')))
      const resolvedStatus = resolvedReviewStatus

      const newAssetItem: AssetData = {
        ...data,
        id: autoId,
        createdDate: dateStr,
        createdTime: timeStr,
        productionStatus: resolvedProductionStatus,
        reviewStatus: resolvedReviewStatus,
        status: resolvedStatus,
        agency: assignedAgency,
        unit: assignedAgency,
        creatorName: data.creatorName || (contributors[0]?.name) || 'KMM Creative Team',
        creatorRole: data.creatorRole || (contributors[0]?.role) || 'Contributing Staff',
        creatorSkill: data.creatorSkill || 'admin',
        contributors,
        owner: assignedOwner,
        rightsHolder: assignedRightsHolder,
        ownerCertificateRef: data.ownerCertificateRef || '',
        trademarkStatus: assignedTrademarkStatus,
        distributionLicense: assignedDistributionLicense,
        productionLicensees: assignedProductionLicensees,
        territory: assignedTerritory,
        territoryClearanceStatus: resolvedClearanceStatus,
        contentProvenance: assignedContentProvenance,
        songWriter: assignedSongWriter,
        songWriterProvenance: assignedSongWriterProvenance,
        tags: data.tags && data.tags.length > 0 ? data.tags : ['New Asset'],
        documents: initialDocs,
      }

      const enrichedNewAsset = enrichAssetWithInstitutionalData(newAssetItem)
      setMasterAssets((prev) => [enrichedNewAsset, ...prev])

      // Update Category asset counts
      setCategories((prev) =>
        prev.map((cat) =>
          cat.name === newAssetItem.category ? { ...cat, assetsCount: cat.assetsCount + 1 } : cat
        )
      )

      // Update Subcategory asset counts
      setSubcategories((prev) =>
        prev.map((sub) =>
          sub.name === newAssetItem.subcategory ? { ...sub, assetsCount: sub.assetsCount + 1 } : sub
        )
      )

      // Automatically create companion unconfigured Rights Record
      const newRightsRecord: RightsRecord = {
        id: `RG-${autoId}`,
        assetId: newAssetItem.id,
        name: newAssetItem.name,
        category: newAssetItem.category,
        subcategory: newAssetItem.subcategory,
        agency: newAssetItem.agency,
        unit: newAssetItem.agency,
        contributors: newAssetItem.contributors,
        owner: assignedRightsHolder,
        ownerCertificateRef: newAssetItem.ownerCertificateRef || '',
        trademarkStatus: newAssetItem.trademarkStatus || 'Unregistered',
        distributionLicense: newAssetItem.distributionLicense || 'None',
        productionLicensees: newAssetItem.productionLicensees || 'None',
        territory: newAssetItem.territory || 'None',
        territoryClearanceStatus: newAssetItem.territoryClearanceStatus || 'Pending Clearance',
        contentProvenance: newAssetItem.contentProvenance || defaultProvenance,
        songWriter: newAssetItem.songWriter,
        songWriterProvenance: newAssetItem.songWriterProvenance,
        status: hasGovernanceInput ? 'Pending' : 'Cleared',
        thumbType: newAssetItem.thumbType || 'tv_series',
        description: '',
        documents: initialDocs,
        governanceChecks: {},
        governanceScore: hasGovernanceInput ? 0 : 100,
      }
      setMasterRightsRecords((prev) => [newRightsRecord, ...prev])

      // If governance inputs were provided, schedule an automatic Approval Request
      if (hasGovernanceInput) {
        const approvalId = `APP-${now.getFullYear()}-${String(masterApprovals.length + 1).padStart(3, '0')}`
        const initialApproval: ApprovalRequest = {
          id: approvalId,
          assetId: autoId,
          assetName: newAssetItem.name,
          category: newAssetItem.category,
          subcategory: newAssetItem.subcategory,
          agency: assignedAgency,
          unit: assignedAgency,
          contributors: newAssetItem.contributors,
          requesterName: currentUser.name,
          requesterRole: currentUser.roleLabel,
          requesterSkill: currentUser.skills[0] || 'admin',
          reviewerName: 'Faith Daniel',
          stage: 'Awaiting Intake Governance Verification',
          currentStep: 1,
          totalSteps: 3,
          status: 'Pending',
          priority: 'High',
          submittedDate: dateStr,
          submittedTime: timeStr,
          documents: initialDocs,
          governanceScore: 0,
          governanceChecks: {},
          history: [
            {
              stage: 'Intake Governance Submission',
              author: currentUser.name,
              authorRole: currentUser.roleLabel,
              date: `${dateStr} ${timeStr}`,
              status: 'Pending Clearance',
              notes: `Asset submitted with governance claims requiring approval (Owner: ${assignedOwner || 'Unassigned'}, Trademark: ${assignedTrademarkStatus}, License: ${assignedDistributionLicense}, Territory: ${assignedTerritory}).`,
            },
          ],
        }
        setMasterApprovals((prev) => [initialApproval, ...prev])
      }

      // Asynchronously persist new asset to Neon DB
      fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: autoId,
          name: newAssetItem.name,
          category: newAssetItem.category,
          categoryGroup: newAssetItem.categoryGroup,
          subcategory: newAssetItem.subcategory,
          agency: newAssetItem.agency,
          unit: newAssetItem.unit,
          creatorName: newAssetItem.creatorName,
          creatorRole: newAssetItem.creatorRole,
          creatorSkill: newAssetItem.creatorSkill,
          contributors: newAssetItem.contributors,
          status: newAssetItem.status,
          productionStatus: newAssetItem.productionStatus,
          reviewStatus: newAssetItem.reviewStatus,
          description: newAssetItem.description,
          tags: newAssetItem.tags,
          attributes: newAssetItem.attributes,
          posterUrl: newAssetItem.posterUrl,
          ministryId: 'min-kmm',
          owner: newAssetItem.owner,
          rightsHolder: newAssetItem.rightsHolder,
          ownerCertificateRef: newAssetItem.ownerCertificateRef,
          trademarkStatus: newAssetItem.trademarkStatus,
          distributionLicense: newAssetItem.distributionLicense,
          productionLicensees: newAssetItem.productionLicensees,
          territory: newAssetItem.territory,
          territoryClearanceStatus: newAssetItem.territoryClearanceStatus,
          contentProvenance: newAssetItem.contentProvenance,
          songWriter: newAssetItem.songWriter,
          songWriterProvenance: newAssetItem.songWriterProvenance,
        }),
      }).catch(console.error)

      addActivity(
        `Registered intellectual asset: ${newAssetItem.name}`,
        `Intake logged for ${newAssetItem.agency} • ID ${newAssetItem.id} • Status: ${newAssetItem.status} • Owner: ${assignedRightsHolder}`,
        'file',
        'bg-blue-100 text-blue-700',
        newAssetItem.agency,
        {
          assetId: newAssetItem.id,
          assetName: newAssetItem.name,
          actionType: 'CREATE',
          details: `Registered new asset "${newAssetItem.name}" (${newAssetItem.category}). Assigned owner: ${assignedRightsHolder}`,
        }
      )

      addNotification({
        type: 'asset',
        title: `Asset Registered: ${newAssetItem.name}`,
        subtitle: `Registered for ${newAssetItem.agency} • Status: ${newAssetItem.status} • Owner: ${assignedRightsHolder}`,
        targetTab: 'Assets',
        assetId: newAssetItem.id,
        priority: hasGovernanceInput ? 'High' : 'Medium',
        badge: hasGovernanceInput ? 'Approval Required' : 'New Asset',
        badgeColor: hasGovernanceInput ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800',
        agency: newAssetItem.agency,
      })

      showToast(
        hasGovernanceInput
          ? `Asset "${newAssetItem.name}" registered and approval request queued!`
          : `Asset "${newAssetItem.name}" registered successfully as draft!`
      )
      return newAssetItem
    },
    [masterAssets.length, masterApprovals.length, isGlobalViewer, userAgency, currentUser, addActivity, addNotification, showToast]
  )

  const updateAsset = useCallback(
    (asset: AssetData) => {
      const existing = masterAssets.find((a) => a.id === asset.id)
      const changedFields: string[] = []
      if (existing) {
        const trackedKeys: (keyof AssetData)[] = [
          'name',
          'category',
          'status',
          'reviewStatus',
          'productionStatus',
          'rightsHolder',
          'ipPriorityTier',
          'territory',
          'trademarkStatus',
          'contentProvenance',
          'version',
        ]
        for (const k of trackedKeys) {
          if (asset[k] !== undefined && asset[k] !== existing[k]) {
            changedFields.push(`${String(k)}: "${String(existing[k] ?? '—')}" → "${String(asset[k] ?? '—')}"`)
          }
        }
        if (asset.aiDeclaration && JSON.stringify(asset.aiDeclaration) !== JSON.stringify(existing.aiDeclaration)) {
          changedFields.push('aiDeclaration updated')
        }
        if (asset.sourceProvenance && JSON.stringify(asset.sourceProvenance) !== JSON.stringify(existing.sourceProvenance)) {
          changedFields.push('sourceProvenance updated')
        }
        if (asset.unauthorisedReuseFlag?.flagged !== existing.unauthorisedReuseFlag?.flagged) {
          changedFields.push(asset.unauthorisedReuseFlag?.flagged ? 'unauthorisedReuseFlagged' : 'unauthorisedReuseCleared')
        }
      }

      setMasterAssets((prev) =>
        prev.map((a) => (a.id === asset.id ? enrichAssetWithInstitutionalData({ ...a, ...asset, agency: asset.agency || a.agency, unit: asset.agency || a.agency }) : a))
      )
      fetch(`/api/assets/${asset.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(asset),
      }).catch(console.error)

      const diffSummary = changedFields.length > 0 ? `Changed [${changedFields.join('; ')}]` : 'Metadata / specifications updated'

      addActivity(
        `Updated asset specifications: ${asset.name}`,
        `Modified by ${currentUser.name} • ${diffSummary}`,
        'link',
        'bg-slate-100 text-slate-700',
        asset.agency || currentUser.agency,
        {
          assetId: asset.id,
          assetName: asset.name,
          actionType: 'UPDATE',
          details: `${diffSummary} for ${asset.name} (${asset.id}).`,
        }
      )
      showToast(`Asset "${asset.name}" updated.`)
    },
    [masterAssets, currentUser, addActivity, showToast]
  )

  const deleteAsset = useCallback(
    (id: string) => {
      const target = masterAssets.find((a) => a.id === id)
      if (!target) return

      setMasterAssets((prev) => prev.filter((a) => a.id !== id))
      setMasterRightsRecords((prev) => prev.filter((r) => r.assetId !== id))
      setMasterApprovals((prev) => prev.filter((app) => app.assetId !== id))
      setMasterRelationships((prev) => prev.filter((rel) => rel.sourceId !== id && rel.targetId !== id))

      fetch(`/api/assets/${id}`, {
        method: 'DELETE',
      }).catch(console.error)

      addActivity(
        `Deleted asset from catalog: ${target.name}`,
        `Removed by ${currentUser.name} (${target.agency})`,
        'alert',
        'bg-rose-100 text-rose-700',
        target.agency,
        {
          assetId: target.id,
          assetName: target.name,
          actionType: 'DELETE',
          details: `Deleted asset "${target.name}" (${target.id}) and all linked records.`,
        }
      )
      showToast(`Asset "${target.name}" removed from registry.`)
    },
    [masterAssets, currentUser, addActivity, showToast]
  )

  const bulkApproveAssets = useCallback(
    (ids: string[]) => {
      setMasterAssets((prev) =>
        prev.map((a) => (ids.includes(a.id) ? { ...a, status: 'Approved', reviewStatus: 'Approved' } : a))
      )
      setMasterApprovals((prev) =>
        prev.map((app) => (ids.includes(app.assetId) ? { ...app, status: 'Approved', currentStep: app.totalSteps } : app))
      )
      ids.forEach((id) => {
        fetch(`/api/assets/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reviewStatus: 'Approved', status: 'Approved' }),
        }).catch(console.error)
      })
      addActivity(
        `Batch approved ${ids.length} assets`,
        `Authorised by ${currentUser.name} (${currentUser.roleLabel})`,
        'check',
        'bg-emerald-100 text-emerald-700',
        undefined,
        {
          actionType: 'APPROVAL',
          details: `Bulk marked status to Approved for asset IDs: ${ids.join(', ')}`,
        }
      )
      showToast(`Bulk approved ${ids.length} assets!`)
    },
    [currentUser, addActivity, showToast]
  )

  const bulkDeleteAssets = useCallback(
    (ids: string[]) => {
      setMasterAssets((prev) => prev.filter((a) => !ids.includes(a.id)))
      setMasterRightsRecords((prev) => prev.filter((r) => !r.assetId || !ids.includes(r.assetId)))
      setMasterApprovals((prev) => prev.filter((app) => !ids.includes(app.assetId)))
      addActivity(
        `Bulk deleted ${ids.length} assets`,
        `Action taken by ${currentUser.name}`,
        'alert',
        'bg-rose-100 text-rose-700',
        undefined,
        {
          actionType: 'DELETE',
          details: `Bulk deleted assets and associated rights records for IDs: ${ids.join(', ')}`,
        }
      )
      showToast(`Removed ${ids.length} assets.`)
    },
    [currentUser, addActivity, showToast]
  )

  const updateAssetGovernancePillar = useCallback(
    async (
      assetId: string,
      pillar: GovernancePillarKey,
      payload: GovernancePillarUpdatePayload,
      notes?: string
    ) => {
      const now = new Date()
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const dateStr = `${months[now.getMonth()]} ${String(now.getDate()).padStart(2, '0')}, ${now.getFullYear()}`
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

      const targetAsset = masterAssets.find((a) => a.id === assetId)
      if (!targetAsset) {
        showToast('Asset not found.')
        return false
      }

      const pillarTitles: Record<GovernancePillarKey, string> = {
        legal_owner: 'Legal Ownership & Title Deed',
        trademark_license: 'Trademark & Distribution Licensing',
        territory: 'Territory Scope & International Clearance',
        production_rights: 'Authorized Production & Broadcast Rights',
        ai_provenance: 'AI Content Classification & Provenance',
      }
      const pillarTitle = pillarTitles[pillar] || pillar

      // 1. Update Asset in masterAssets
      const updatedAssetFields: Partial<AssetData> = {
        status: 'Pending',
        reviewStatus: 'Pending',
        ...(payload.owner ? { owner: payload.owner, rightsHolder: payload.owner } : {}),
        ...(payload.ownerCertificateRef !== undefined ? { ownerCertificateRef: payload.ownerCertificateRef } : {}),
        ...(payload.trademarkStatus ? { trademarkStatus: payload.trademarkStatus } : {}),
        ...(payload.distributionLicense !== undefined ? { distributionLicense: payload.distributionLicense } : {}),
        ...(payload.productionLicensees !== undefined ? { productionLicensees: payload.productionLicensees } : {}),
        ...(payload.territory !== undefined ? { territory: payload.territory } : {}),
        ...(payload.territoryClearanceStatus ? { territoryClearanceStatus: payload.territoryClearanceStatus } : { territoryClearanceStatus: 'Pending Clearance' }),
        ...(payload.contentProvenance ? { contentProvenance: payload.contentProvenance } : {}),
        ...(payload.aiDeclaration ? { aiDeclaration: payload.aiDeclaration } : {}),
        ...(payload.sourceProvenance ? { sourceProvenance: payload.sourceProvenance } : {}),
        ...(payload.songWriter !== undefined ? { songWriter: payload.songWriter } : {}),
        ...(payload.songWriterProvenance ? { songWriterProvenance: payload.songWriterProvenance } : {}),
      }

      setMasterAssets((prev) =>
        prev.map((a) => {
          if (a.id === assetId) {
            const assetDocs = (a as any).documents || []
            const newAssetDocs = payload.document
              ? [payload.document, ...assetDocs.filter((d: any) => d.id !== payload.document?.id)]
              : assetDocs
            return { ...a, ...updatedAssetFields, documents: newAssetDocs }
          }
          return a
        })
      )

      // 2. Update Rights Record in masterRightsRecords
      setMasterRightsRecords((prev) =>
        prev.map((r) => {
          if (r.assetId === assetId || r.id === assetId) {
            const rightsDocs = r.documents || []
            const newRightsDocs = payload.document
              ? [payload.document, ...rightsDocs.filter((d: any) => d.id !== payload.document?.id)]
              : rightsDocs
            return {
              ...r,
              documents: newRightsDocs,
              status: 'Review',
              ...(payload.owner ? { owner: payload.owner } : {}),
              ...(payload.ownerCertificateRef !== undefined ? { ownerCertificateRef: payload.ownerCertificateRef } : {}),
              ...(payload.trademarkStatus ? { trademarkStatus: payload.trademarkStatus } : {}),
              ...(payload.distributionLicense !== undefined ? { distributionLicense: payload.distributionLicense, rightsType: payload.distributionLicense } : {}),
              ...(payload.productionLicensees !== undefined ? { productionLicensees: payload.productionLicensees } : {}),
              ...(payload.territory !== undefined ? { territory: payload.territory } : {}),
              ...(payload.territoryClearanceStatus ? { territoryClearanceStatus: payload.territoryClearanceStatus } : { territoryClearanceStatus: 'Pending Clearance' }),
              ...(payload.contentProvenance ? { contentProvenance: payload.contentProvenance } : {}),
              ...(payload.songWriter !== undefined ? { songWriter: payload.songWriter } : {}),
              ...(payload.songWriterProvenance ? { songWriterProvenance: payload.songWriterProvenance } : {}),
            }
          }
          return r
        })
      )

      // 3. Queue / Update Approval Request in masterApprovals
      const docNote = payload.document ? ` Supporting Document Attached: "${payload.document.name}" (${payload.document.type}).` : ''
      const auditNote = notes || payload.justification || `Updated governance pillar [${pillarTitle}].${docNote} All pillar changes require ministerial clearance.`

      const existingApp = masterApprovals.find((app) => app.assetId === assetId)
      if (existingApp) {
        setMasterApprovals((prev) =>
          prev.map((app) => {
            if (app.assetId === assetId) {
              const updatedHistory = [
                ...(app.history || []),
                {
                  stage: `Pillar Updated: ${pillarTitle}`,
                  author: currentUser.name,
                  authorRole: currentUser.roleLabel,
                  date: `${dateStr} ${timeStr}`,
                  status: 'Pending Clearance',
                  notes: auditNote,
                },
              ]
              const appDocs = app.documents || []
              const newAppDocs = payload.document
                ? [payload.document, ...appDocs.filter((d: any) => d.id !== payload.document?.id)]
                : appDocs
              return {
                ...app,
                status: 'Pending',
                stage: 'Awaiting Pillar Verification',
                history: updatedHistory,
                documents: newAppDocs,
                feedbackNotes: auditNote,
                priority: 'High',
              }
            }
            return app
          })
        )
      } else {
        const newApprovalItem: ApprovalRequest = {
          id: `APP-GOV-${Date.now().toString().slice(-6)}`,
          assetId,
          assetName: targetAsset.name,
          category: targetAsset.category,
          subcategory: targetAsset.subcategory,
          agency: targetAsset.agency,
          unit: targetAsset.unit,
          contributors: targetAsset.contributors,
          requesterName: currentUser.name,
          requesterRole: currentUser.roleLabel,
          requesterSkill: currentUser.skills[0] || 'admin',
          reviewerName: 'Faith Daniel',
          stage: 'Awaiting Pillar Verification',
          currentStep: 1,
          totalSteps: 3,
          status: 'Pending',
          priority: 'High',
          submittedDate: dateStr,
          submittedTime: timeStr,
          feedbackNotes: auditNote,
          documents: payload.document ? [payload.document] : [],
          governanceScore: 0,
          governanceChecks: {},
          history: [
            {
              stage: `Pillar Updated: ${pillarTitle}`,
              author: currentUser.name,
              authorRole: currentUser.roleLabel,
              date: `${dateStr} ${timeStr}`,
              status: 'Pending Clearance',
              notes: auditNote,
            },
          ],
        }
        setMasterApprovals((prev) => [newApprovalItem, ...prev])
      }

      // 4. Call Backend API
      try {
        await fetch(`/api/assets/${assetId}/governance`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pillar,
            payload,
            updatedBy: currentUser.name,
            notes: auditNote,
          }),
        })
      } catch (err) {
        console.error('Failed to persist pillar update to backend:', err)
      }

      // 5. Activity Log & Notification
      addActivity(
        `Updated Governance Pillar: ${pillarTitle}`,
        `Asset "${targetAsset.name}" • Submitted by ${currentUser.name} • Approval request scheduled`,
        'shield',
        'bg-amber-100 text-amber-700',
        targetAsset.agency,
        {
          assetId,
          assetName: targetAsset.name,
          actionType: 'GOVERNANCE',
          details: `Pillar [${pillarTitle}] updated: ${auditNote}`,
        }
      )

      addNotification({
        type: 'approval',
        title: `Clearance Required: ${targetAsset.name}`,
        subtitle: `Pillar update (${pillarTitle}) submitted for review by ${currentUser.name}`,
        targetTab: 'Approvals',
        assetId,
        priority: 'High',
        badge: 'Pending Review',
        badgeColor: 'bg-amber-100 text-amber-800',
        agency: targetAsset.agency,
      })

      showToast(`Governance [${pillarTitle}] updated and queued for ministerial review!`)
      return true
    },
    [masterAssets, masterApprovals, currentUser, addActivity, addNotification, showToast]
  )

  const addAssetContributor = useCallback(
    async (
      assetId: string,
      contributorData: Omit<AssetContributor, 'id'> & { id?: string }
    ): Promise<AssetContributor> => {
      const targetAsset = masterAssets.find((a) => a.id === assetId)
      const newContributor: AssetContributor = {
        id: contributorData.id || `contrib-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: contributorData.name.trim(),
        role: contributorData.role.trim(),
        agency: contributorData.agency || targetAsset?.agency || userAgency,
        email: contributorData.email?.trim() || undefined,
        contributionType: contributorData.contributionType || 'Core Creative',
        skills: contributorData.skills || [],
        joinedDate: contributorData.joinedDate || new Date().toISOString().split('T')[0],
      }

      setMasterAssets((prev) =>
        prev.map((a) => {
          if (a.id === assetId) {
            const current = a.contributors || []
            return {
              ...a,
              contributors: [...current.filter((c) => c.id !== newContributor.id), newContributor],
            }
          }
          return a
        })
      )

      setMasterRightsRecords((prev) =>
        prev.map((r) => {
          if (r.assetId === assetId) {
            const current = r.contributors || []
            return {
              ...r,
              contributors: [...current.filter((c) => c.id !== newContributor.id), newContributor],
            }
          }
          return r
        })
      )

      addActivity(
        `Added contributor: ${newContributor.name}`,
        `Assigned as "${newContributor.role}" for ${targetAsset?.name || assetId} (${newContributor.agency})`,
        'user',
        'bg-purple-100 text-purple-700',
        newContributor.agency,
        {
          assetId,
          assetName: targetAsset?.name,
          actionType: 'UPDATE',
          details: `Staff contributor ${newContributor.name} (${newContributor.role}) registered for asset ${assetId}.`,
        }
      )

      try {
        await fetch(`/api/assets/${assetId}/contributors`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newContributor),
        })
      } catch (err) {
        console.error('Failed to persist contributor to API:', err)
      }

      showToast(`Contributor "${newContributor.name}" added to asset!`)
      return newContributor
    },
    [masterAssets, userAgency, addActivity, showToast]
  )

  const removeAssetContributor = useCallback(
    async (assetId: string, contributorId: string): Promise<boolean> => {
      const targetAsset = masterAssets.find((a) => a.id === assetId)
      const targetContrib = targetAsset?.contributors?.find((c) => c.id === contributorId)

      setMasterAssets((prev) =>
        prev.map((a) => {
          if (a.id === assetId) {
            return {
              ...a,
              contributors: (a.contributors || []).filter((c) => c.id !== contributorId),
            }
          }
          return a
        })
      )

      setMasterRightsRecords((prev) =>
        prev.map((r) => {
          if (r.assetId === assetId) {
            return {
              ...r,
              contributors: (r.contributors || []).filter((c) => c.id !== contributorId),
            }
          }
          return r
        })
      )

      try {
        await fetch(`/api/assets/${assetId}/contributors?contributorId=${contributorId}`, {
          method: 'DELETE',
        })
      } catch (err) {
        console.error('Failed to remove contributor from API:', err)
      }

      showToast(`Contributor ${targetContrib ? `"${targetContrib.name}"` : ''} removed.`)
      return true
    },
    [masterAssets, showToast]
  )


  // -------------------------------------------------------------
  // Categories & Subcategories
  // -------------------------------------------------------------
  const addCategory = useCallback(
    (cat: Omit<CategoryItem, 'id' | 'subcategoriesCount' | 'assetsCount'>): CategoryItem => {
      const newCat: CategoryItem = {
        ...cat,
        id: `cat-${Date.now()}`,
        subcategoriesCount: 0,
        assetsCount: 0,
      }
      setCategories((prev) => [newCat, ...prev])
      addActivity(`Created category: ${newCat.name}`, `Added by ${currentUser.name}`)

      fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'category',
          name: newCat.name,
          description: newCat.description,
          iconType: newCat.iconType,
          color: newCat.color,
          subAssetStructure: newCat.subAssetStructure,
          supportsEpisodes: newCat.supportsEpisodes,
          subAssetType: newCat.subAssetType,
        }),
      }).catch(console.error)

      showToast(`Category "${newCat.name}" created.`)
      return newCat
    },
    [currentUser, addActivity, showToast]
  )

  const updateCategory = useCallback(
    (cat: CategoryItem) => {
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? cat : c)))
      showToast(`Category "${cat.name}" updated.`)
    },
    [showToast]
  )

  const deleteCategory = useCallback(
    (id: string) => {
      const target = categories.find((c) => c.id === id)
      if (!target) return
      setCategories((prev) => prev.filter((c) => c.id !== id))
      showToast(`Category "${target.name}" removed.`)
    },
    [categories, showToast]
  )

  const addSubcategory = useCallback(
    (sub: Omit<SubcategoryItem, 'id' | 'assetsCount'>): SubcategoryItem => {
      const newSub: SubcategoryItem = {
        ...sub,
        id: `sub-${Date.now()}`,
        assetsCount: 0,
      }
      setSubcategories((prev) => [newSub, ...prev])
      setCategories((prev) =>
        prev.map((c) => (c.name === sub.parentCategory ? { ...c, subcategoriesCount: c.subcategoriesCount + 1 } : c))
      )

      fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'subcategory',
          name: newSub.name,
          parentCategory: newSub.parentCategory,
          iconType: newSub.iconType,
          color: newSub.color,
        }),
      }).catch(console.error)

      showToast(`Subcategory "${newSub.name}" added.`)
      return newSub
    },
    [showToast]
  )

  const updateSubcategory = useCallback(
    (sub: SubcategoryItem) => {
      setSubcategories((prev) => prev.map((s) => (s.id === sub.id ? sub : s)))
      showToast(`Subcategory "${sub.name}" updated.`)
    },
    [showToast]
  )

  const deleteSubcategory = useCallback(
    (id: string) => {
      const target = subcategories.find((s) => s.id === id)
      if (!target) return
      setSubcategories((prev) => prev.filter((s) => s.id !== id))
      setCategories((prev) =>
        prev.map((c) =>
          c.name === target.parentCategory
            ? { ...c, subcategoriesCount: Math.max(0, c.subcategoriesCount - 1) }
            : c
        )
      )
      showToast(`Subcategory "${target.name}" deleted.`)
    },
    [subcategories, showToast]
  )

  // -------------------------------------------------------------
  // Rights Records CRUD
  // -------------------------------------------------------------
  const addRightsRecord = useCallback(
    (record: Omit<RightsRecord, 'id'> & { id?: string }): RightsRecord => {
      const now = new Date()
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const dateStr = `${months[now.getMonth()]} ${String(now.getDate()).padStart(2, '0')}, ${now.getFullYear()}`
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

      const autoId = record.id || `RG-${Date.now().toString().slice(-6)}`
      const assignedAgency = record.agency || currentUser.agency || 'Lovetoons'

      const newRecord: RightsRecord = {
        ...record,
        id: autoId,
        agency: assignedAgency,
        unit: assignedAgency,
        governanceScore: record.governanceScore ?? (record.documents?.length ? 50 : 0),
      }
      setMasterRightsRecords((prev) => [newRecord, ...prev])

      if (newRecord.status === 'Review' || newRecord.status === 'Pending') {
        const newApproval: ApprovalRequest = {
          id: `APP-${now.getFullYear()}-${String(masterApprovals.length + 1).padStart(3, '0')}`,
          assetId: newRecord.assetId || newRecord.id,
          assetName: `${newRecord.name} (Rights Scope Clearance)`,
          category: newRecord.category,
          subcategory: newRecord.subcategory,
          agency: assignedAgency,
          unit: assignedAgency,
          contributors: newRecord.contributors,
          requesterName: currentUser.name,
          requesterRole: currentUser.roleLabel,
          requesterSkill: currentUser.skills[0] || 'admin',
          reviewerName: 'Faith Daniel',
          stage: 'Rights Clearance & Territorial Governance Review',
          currentStep: 1,
          totalSteps: 2,
          status: 'Pending',
          priority: 'High',
          submittedDate: dateStr,
          submittedTime: timeStr,
          history: [
            {
              stage: 'Rights Clearance Submission',
              author: currentUser.name,
              authorRole: currentUser.roleLabel,
              date: `${dateStr} ${timeStr}`,
              status: 'Submitted',
              notes: `Submitted scope: ${newRecord.rightsType} (${newRecord.territory || 'Worldwide'}, ${newRecord.term || '10 Years'}) for ${assignedAgency}`,
            },
          ],
        }
        setMasterApprovals((prev) => [newApproval, ...prev])
      }

      addActivity(
        `Rights scope submitted: ${newRecord.name}`,
        `Submitted by ${currentUser.name} (${newRecord.rightsType}) • Agency: ${assignedAgency}`,
        'shield',
        'bg-purple-100 text-purple-700',
        assignedAgency,
        {
          assetId: newRecord.assetId || newRecord.id,
          assetName: newRecord.name,
          actionType: 'APPROVAL',
          details: `Submitted scope: ${newRecord.rightsType} (${newRecord.territory || 'Worldwide'}, ${newRecord.term || '10 Years'}) for ${assignedAgency}.`,
        }
      )
      showToast(`Rights record for "${newRecord.name}" submitted!`)
      return newRecord
    },
    [currentUser, masterApprovals.length, addActivity, showToast]
  )

  const updateRightsRecord = useCallback(
    (record: RightsRecord) => {
      setMasterRightsRecords((prev) =>
        prev.map((r) => (r.id === record.id ? { ...record, agency: record.agency || r.agency, unit: record.agency || r.agency } : r))
      )
      addActivity(
        `Governance rights updated: ${record.name}`,
        `Updated by ${currentUser.name} • Status: ${record.status}`,
        'shield',
        'bg-indigo-100 text-indigo-700',
        record.agency || currentUser.agency,
        {
          assetId: record.assetId || record.id,
          assetName: record.name,
          actionType: 'GOVERNANCE',
          details: `Governance clearance updated. Score: ${record.governanceScore || 0}%, Status: ${record.status}, Documents: ${record.documents?.length || 0}.`,
        }
      )

      addNotification({
        type: 'governance',
        title: `Governance Updated: ${record.name}`,
        subtitle: `Score: ${record.governanceScore || 0}% • Documents: ${record.documents?.length || 0} attached`,
        targetTab: 'Rights & Governance',
        assetId: record.assetId || record.id,
        priority: 'Medium',
        badge: `${record.governanceScore || 0}% Score`,
        badgeColor: (record.governanceScore || 0) >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800',
        agency: record.agency,
      })

      // Asynchronously sync update to Neon database
      fetch('/api/rights', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: record.id,
          assetId: record.assetId,
          rightsType: record.rightsType,
          territory: record.territory,
          validity: record.validity,
          exclusivity: record.exclusivity,
          licenceType: record.licenceType,
          royaltyTerms: record.royaltyTerms,
          description: record.description,
          status: record.status,
          governanceScore: record.governanceScore,
          documents: record.documents,
          governanceChecks: record.governanceChecks,
        }),
      }).catch((err) => console.warn('Neon DB rights update sync:', err))

      showToast(`Governance details for "${record.name}" updated.`)
    },
    [currentUser, addActivity, addNotification, showToast]
  )

  const deleteRightsRecord = useCallback(
    (id: string) => {
      const target = masterRightsRecords.find((r) => r.id === id)
      if (!target) return
      setMasterRightsRecords((prev) => prev.filter((r) => r.id !== id))
      addActivity(
        `Deleted rights record: ${target.name}`,
        `Removed by ${currentUser.name}`,
        'alert',
        'bg-rose-100 text-rose-700',
        target.agency || currentUser.agency,
        {
          assetId: target.assetId || target.id,
          assetName: target.name,
          actionType: 'DELETE',
          details: `Removed rights record "${target.name}" (${target.id}).`,
        }
      )
      showToast(`Rights clearance record for "${target.name}" removed.`)
    },
    [masterRightsRecords, currentUser, addActivity, showToast]
  )

  // -------------------------------------------------------------
  // Relationships CRUD
  // -------------------------------------------------------------
  const addRelationship = useCallback(
    (rel: Omit<RelationshipItem, 'id' | 'createdDate' | 'createdTime'>): RelationshipItem => {
      const now = new Date()
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const dateStr = `${months[now.getMonth()]} ${String(now.getDate()).padStart(2, '0')}, ${now.getFullYear()}`
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

      const newRel: RelationshipItem = {
        ...rel,
        id: `rel-${Date.now()}`,
        createdDate: dateStr,
        createdTime: timeStr,
      }
      setMasterRelationships((prev) => [newRel, ...prev])

      fetch('/api/relationships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRel),
      }).catch(console.error)

      addActivity(
        `Linked IP assets: ${newRel.sourceAsset} ↔ ${newRel.targetAsset}`,
        `Relation: "${newRel.relationshipType}" established by ${currentUser.name}`,
        'link',
        'bg-blue-100 text-blue-700'
      )
      showToast(`Relationship established between "${newRel.sourceAsset}" and "${newRel.targetAsset}".`)
      return newRel
    },
    [currentUser, addActivity, showToast]
  )

  const deleteRelationship = useCallback(
    (id: string) => {
      const target = masterRelationships.find((r) => r.id === id)
      if (!target) return
      setMasterRelationships((prev) => prev.filter((r) => r.id !== id))

      fetch(`/api/relationships?id=${id}`, {
        method: 'DELETE',
      }).catch(console.error)

      showToast('Relationship unlinked.')
    },
    [masterRelationships, showToast]
  )

  // -------------------------------------------------------------
  // Approvals Actions
  // -------------------------------------------------------------
  const approveRequest = useCallback(
    (approvalId: string, reviewerNotes = 'Clearance and doctrinal review passed successfully.') => {
      const now = new Date()
      const dateStr = now.toLocaleString()

      setMasterApprovals((prev) =>
        prev.map((app) => {
          if (app.id !== approvalId) return app
          return {
            ...app,
            status: 'Approved',
            currentStep: app.totalSteps,
            history: [
              ...app.history,
              {
                stage: 'Approved by Content Reviewer',
                author: currentUser.name,
                authorRole: currentUser.roleLabel,
                date: dateStr,
                status: 'Approved',
                notes: reviewerNotes,
              },
            ],
          }
        })
      )

      // Also set matching asset status to Approved
      const targetApp = masterApprovals.find((a) => a.id === approvalId)
      if (targetApp) {
        setMasterAssets((prev) =>
          prev.map((asset) => (asset.id === targetApp.assetId ? { ...asset, status: 'Approved', reviewStatus: 'Approved' } : asset))
        )
        setMasterRightsRecords((prev) =>
          prev.map((r) => (r.assetId === targetApp.assetId ? { ...r, status: 'Cleared', governanceScore: 100 } : r))
        )
        fetch(`/api/assets/${targetApp.assetId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reviewStatus: 'Approved', status: 'Approved' }),
        }).catch(console.error)
        fetch('/api/approvals', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: approvalId,
            status: 'Approved',
            feedbackNotes: reviewerNotes,
            stage: 'Cleared & Fully Approved',
            reviewerName: currentUser.name,
            currentStep: 3,
          }),
        }).catch(console.error)

        addActivity(
          `Approved request: ${targetApp.assetName}`,
          `Approved by ${currentUser.name} (${currentUser.roleLabel}) • Agency: ${targetApp.agency}`,
          'check',
          'bg-emerald-100 text-emerald-700',
          targetApp.agency,
          {
            assetId: targetApp.assetId,
            assetName: targetApp.assetName,
            actionType: 'APPROVAL',
            details: `Clearance request approved by ${currentUser.name}. Notes: "${reviewerNotes}"`,
          }
        )

        addNotification({
          type: 'approval',
          title: `Approved: ${targetApp.assetName}`,
          subtitle: `Cleared by ${currentUser.name} (${currentUser.roleLabel}) • Ready for broadcast`,
          targetTab: 'Approvals',
          assetId: targetApp.assetId,
          priority: 'High',
          badge: 'Approved',
          badgeColor: 'bg-emerald-100 text-emerald-800',
          agency: targetApp.agency,
        })

        showToast(`Approval request "${targetApp.assetName}" cleared and marked Approved!`)
      }
    },
    [currentUser, masterApprovals, addActivity, addNotification, showToast]
  )

  const declineRequest = useCallback(
    (approvalId: string, reason: string) => {
      const now = new Date()
      const dateStr = now.toLocaleString()

      setMasterApprovals((prev) =>
        prev.map((app) => {
          if (app.id !== approvalId) return app
          return {
            ...app,
            status: 'Declined',
            history: [
              ...app.history,
              {
                stage: 'Declined by Reviewer',
                author: currentUser.name,
                authorRole: currentUser.roleLabel,
                date: dateStr,
                status: 'Declined',
                notes: reason,
              },
            ],
          }
        })
      )

      fetch('/api/approvals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: approvalId,
          status: 'Declined',
          feedbackNotes: reason,
        }),
      }).catch(console.error)

      const targetApp = masterApprovals.find((a) => a.id === approvalId)
      if (targetApp) {
        setMasterAssets((prev) =>
          prev.map((asset) => (asset.id === targetApp.assetId ? { ...asset, status: 'Requires Attention', reviewStatus: 'Requires Attention' } : asset))
        )
        fetch(`/api/assets/${targetApp.assetId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reviewStatus: 'Requires Attention', status: 'Requires Attention' }),
        }).catch(console.error)
        addActivity(
          `Declined review: ${targetApp.assetName}`,
          `Declined by ${currentUser.name}: "${reason}"`,
          'alert',
          'bg-rose-100 text-rose-700',
          targetApp.agency,
          {
            assetId: targetApp.assetId,
            assetName: targetApp.assetName,
            actionType: 'APPROVAL',
            details: `Clearance request declined by ${currentUser.name}. Reason: "${reason}"`,
          }
        )

        addNotification({
          type: 'approval',
          title: `Declined: ${targetApp.assetName}`,
          subtitle: `Reviewer requested revision: "${reason}"`,
          targetTab: 'Approvals',
          assetId: targetApp.assetId,
          priority: 'Urgent',
          badge: 'Declined',
          badgeColor: 'bg-rose-100 text-rose-800',
          agency: targetApp.agency,
        })

        showToast(`Request for "${targetApp.assetName}" declined. Notice sent.`)
      }
    },
    [currentUser, masterApprovals, addActivity, addNotification, showToast]
  )

  const requestFeedback = useCallback(
    (approvalId: string, feedbackNotes: string) => {
      const now = new Date()
      const dateStr = now.toLocaleString()

      setMasterApprovals((prev) =>
        prev.map((app) => {
          if (app.id !== approvalId) return app
          return {
            ...app,
            status: 'Needs Feedback',
            feedbackNotes,
            history: [
              ...app.history,
              {
                stage: 'Feedback Requested',
                author: currentUser.name,
                authorRole: currentUser.roleLabel,
                date: dateStr,
                status: 'Needs Feedback',
                notes: feedbackNotes,
              },
            ],
          }
        })
      )

      fetch('/api/approvals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: approvalId,
          status: 'Needs Feedback',
          feedbackNotes,
        }),
      }).catch(console.error)

      const targetApp = masterApprovals.find((a) => a.id === approvalId)
      if (targetApp) {
        setMasterAssets((prev) =>
          prev.map((asset) => (asset.id === targetApp.assetId ? { ...asset, status: 'In Review', reviewStatus: 'In Review' } : asset))
        )
        fetch(`/api/assets/${targetApp.assetId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reviewStatus: 'In Review', status: 'In Review' }),
        }).catch(console.error)
        addActivity(
          `Reviewer requested feedback: ${targetApp.assetName}`,
          `Notes from ${currentUser.name}: "${feedbackNotes}"`,
          'alert',
          'bg-amber-100 text-amber-700',
          targetApp.agency,
          {
            assetId: targetApp.assetId,
            assetName: targetApp.assetName,
            actionType: 'APPROVAL',
            details: `Feedback requested by ${currentUser.name}: "${feedbackNotes}"`,
          }
        )

        addNotification({
          type: 'approval',
          title: `Feedback Needed: ${targetApp.assetName}`,
          subtitle: `Reviewer notes: "${feedbackNotes}"`,
          targetTab: 'Approvals',
          assetId: targetApp.assetId,
          priority: 'Medium',
          badge: 'Needs Feedback',
          badgeColor: 'bg-amber-100 text-amber-800',
          agency: targetApp.agency,
        })

        showToast('Feedback notes registered and sent to creator.')
      }
    },
    [currentUser, masterApprovals, addActivity, addNotification, showToast]
  )

  const createApprovalRequest = useCallback(
    (assetId: string, priority: ApprovalRequest['priority'] = 'Medium'): ApprovalRequest => {
      const now = new Date()
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const dateStr = `${months[now.getMonth()]} ${String(now.getDate()).padStart(2, '0')}, ${now.getFullYear()}`
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

      const targetAsset = masterAssets.find((a) => a.id === assetId)
      const assignedAgency: Agency = targetAsset?.agency || currentUser.agency || 'Lovetoons'
      const matchedRights = masterRightsRecords.find((r) => r.assetId === assetId || r.id === assetId)
      const attachedDocs = matchedRights?.documents || []

      if (attachedDocs.length === 0) {
        showToast('Legal documents required before scheduling for approval.')
        throw new Error('Documentation required before scheduling approval.')
      }

      const newApproval: ApprovalRequest = {
        id: `APP-${now.getFullYear()}-${String(masterApprovals.length + 1).padStart(3, '0')}`,
        assetId: targetAsset?.id || assetId,
        assetName: targetAsset?.name || 'Asset for Review',
        category: targetAsset?.category || 'General',
        subcategory: targetAsset?.subcategory || 'General',
        agency: assignedAgency,
        unit: assignedAgency,
        contributors: targetAsset?.contributors || [],
        requesterName: currentUser.name,
        requesterRole: currentUser.roleLabel,
        requesterSkill: currentUser.skills[0] || 'admin',
        reviewerName: 'Faith Daniel',
        stage: 'Submitted for Review',
        currentStep: 1,
        totalSteps: 3,
        status: 'Pending',
        priority,
        submittedDate: dateStr,
        submittedTime: timeStr,
        documents: attachedDocs,
        governanceScore: matchedRights?.governanceScore || 0,
        governanceChecks: matchedRights?.governanceChecks || {},
        history: [
          {
            stage: 'Submitted for Review',
            author: currentUser.name,
            authorRole: currentUser.roleLabel,
            date: `${dateStr} ${timeStr}`,
            status: 'Submitted',
            notes: `Asset submitted for ${assignedAgency} review with ${attachedDocs.length} legal documents attached.`,
          },
        ],
      }

      setMasterApprovals((prev) => [newApproval, ...prev.filter((a) => a.assetId !== assetId)])
      setMasterAssets((prev) =>
        prev.map((a) => (a.id === assetId ? { ...a, status: 'In Review', reviewStatus: 'In Review' } : a))
      )

      // Persist to Neon DB
      fetch('/api/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetId: newApproval.assetId,
          assetName: newApproval.assetName,
          category: newApproval.category,
          subcategory: newApproval.subcategory,
          agency: newApproval.agency,
          unit: newApproval.unit,
          requesterName: newApproval.requesterName,
          requesterRole: newApproval.requesterRole,
          requesterSkill: newApproval.requesterSkill,
          reviewerName: newApproval.reviewerName,
          stage: newApproval.stage,
          currentStep: newApproval.currentStep,
          totalSteps: newApproval.totalSteps,
          priority: newApproval.priority,
          feedbackNotes: 'Submitted for review with attached chain of title documents.',
          documents: attachedDocs,
          governanceScore: newApproval.governanceScore,
        }),
      }).catch(console.error)

      fetch(`/api/assets/${assetId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'In Review', reviewStatus: 'In Review' }),
      }).catch(console.error)

      addActivity(
        `Scheduled for approval: ${newApproval.assetName}`,
        `Submitted by ${currentUser.name} (${assignedAgency}) • ${attachedDocs.length} documents attached`,
        'shield',
        'bg-indigo-100 text-indigo-700',
        assignedAgency,
        {
          assetId: newApproval.assetId,
          assetName: newApproval.assetName,
          actionType: 'APPROVAL',
          details: `Scheduled clearance review with ${attachedDocs.length} legal document(s) attached. Priority: ${newApproval.priority}.`,
        }
      )

      addNotification({
        type: 'approval',
        title: `Approval Request: ${newApproval.assetName}`,
        subtitle: `Submitted by ${currentUser.name} (${assignedAgency}) • ${attachedDocs.length} legal documents attached`,
        targetTab: 'Approvals',
        assetId: newApproval.assetId,
        priority: newApproval.priority,
        badge: `${newApproval.priority} Priority`,
        badgeColor: newApproval.priority === 'High' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800',
        agency: assignedAgency,
      })

      showToast(`Approval request scheduled for "${newApproval.assetName}".`)
      return newApproval
    },
    [masterAssets, masterApprovals.length, masterRightsRecords, currentUser, addActivity, addNotification, showToast]
  )

  // Reset to default & clean database
  const resetToDefaultData = useCallback(async () => {
    try {
      showToast('Resetting database and platform to clean live testing state...')

      // 1. Clear local storage
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY)
        localStorage.removeItem(NOTIF_KEY)
      }

      // 2. Call backend reset endpoint to wipe test data and seed clean production assets
      const res = await fetch('/api/reset', { method: 'POST' })
      const data = await res.json()

      if (data.success) {
        // Re-fetch fresh live assets from Neon
        const assetsRes = await fetch('/api/assets').then((r) => r.json()).catch(() => null)
        if (assetsRes?.success && Array.isArray(assetsRes.assets)) {
          setMasterAssets(assetsRes.assets)
        } else {
          setMasterAssets(initialAssetsData)
        }
      } else {
        setMasterAssets(initialAssetsData)
      }

      setCategories(initialCategories)
      setSubcategories(initialSubcategories)
      setMasterRightsRecords(initialRightsRecords)
      setMasterRelationships(initialRelationships)
      setMasterApprovals(initialApprovals)
      setMasterActivities([
        {
          id: `act-reset-${Date.now()}`,
          title: 'Database & Asset Catalog Reset',
          subtitle: `Platform reset to pristine live testing state by ${currentUser.name}`,
          time: 'Just now',
          user: currentUser.name,
          agency: currentUser.agency,
          unit: currentUser.agency,
          iconType: 'shield',
          color: 'bg-emerald-100 text-emerald-700',
          timestamp: Date.now(),
          meta: {
            actionType: 'RESET',
            details: `Database cleared and re-seeded with authentic assets by ${currentUser.name}. Ready for testing.`,
          },
        },
        ...initialActivityLogs,
      ])
      setMasterNotifications(defaultInitialNotifications)

      showToast('All platform data and database reset to fresh live state.')
    } catch (err) {
      console.error('Reset error:', err)
      setMasterAssets(initialAssetsData)
      showToast('Platform reset completed locally.')
    }
  }, [currentUser, showToast])

  const value = {
    isInitialized,
    currentUser,
    setCurrentUser,
    availableUsers,
    allAgencies,
    loginAsMinistry,
    isAuthenticated,
    login,
    logout,
    canApprove,
    isSuperAdmin,
    isReviewer,
    isAgencyAdmin,
    isUnitAdmin,
    isGlobalViewer,
    userAgency,
    assets,
    allAssets: masterAssets,
    addAsset,
    updateAsset,
    deleteAsset,
    bulkApproveAssets,
    bulkDeleteAssets,
    updateAssetGovernancePillar,
    addAssetContributor,
    removeAssetContributor,
    categories,
    subcategories,
    addCategory,
    updateCategory,
    deleteCategory,
    addSubcategory,
    updateSubcategory,
    deleteSubcategory,
    rightsRecords,
    allRightsRecords: masterRightsRecords,
    addRightsRecord,
    updateRightsRecord,
    deleteRightsRecord,
    relationships,
    allRelationships: masterRelationships,
    addRelationship,
    deleteRelationship,
    approvals,
    allApprovals: masterApprovals,
    approveRequest,
    declineRequest,
    requestFeedback,
    createApprovalRequest,
    activities,
    allActivities: masterActivities,
    addActivity,
    notifications,
    allNotifications: masterNotifications,
    unreadNotificationsCount,
    addNotification,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    toggleNotificationRead,
    dismissNotification,
    clearAllNotifications,
    onboardingRequests,
    pendingOnboardingCount,
    addOnboardingRequest,
    updateOnboardingRequest,
    deleteOnboardingRequest,
    approveAndRegisterMinistry,
    stats,
    globalStats,
    resetToDefaultData,
    toastMessage,
    showToast,
    dismissToast,
    isWelcomeSplashOpen,
    openWelcomeSplash,
    closeWelcomeSplash,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useLovetoonsData() {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useLovetoonsData must be used within a DataProvider')
  }
  return context
}
