"use client"

import * as React from "react"

export type UserRole = "customer" | "vendor" | "admin"
export type SubscriptionPlan = "free" | "premium"

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Admin",
}

export type SessionUser = {
  id: string
  name: string
  email: string
  image?: string
  role: UserRole
  businessName?: string
  subscriptionPlan?: SubscriptionPlan
}

type SessionContextValue = {
  user: SessionUser | null
  isLoading: boolean
  signInAs: (role: UserRole) => void
  signOut: () => void
}

/**
 * Temporary demo session.
 *
 * The navbar only depends on the small contract below
 * (`user`, `isLoading`, `signOut`), so switching to Better Auth later means
 * replacing the provider body with `authClient.useSession()` - no navbar
 * component has to change.
 */
const STORAGE_KEY = "wedplan-demo-session"
// Sentinel returned by the server snapshot. React keeps it during hydration
// and immediately replaces it with the real client snapshot afterwards.
const SERVER_SNAPSHOT = "__wedplan_server__"

export const DEMO_USERS: Record<UserRole, SessionUser> = {
  customer: {
    id: "demo-customer",
    name: "Amelia Hart",
    email: "customer@wedplan.demo",
    image: "https://i.pravatar.cc/160?img=47",
    role: "customer",
  },
  vendor: {
    id: "demo-vendor",
    name: "Noah Bennett",
    email: "vendor@wedplan.demo",
    image: "https://i.pravatar.cc/160?img=12",
    role: "vendor",
    businessName: "Rose & Vine Events",
    subscriptionPlan: "free",
  },
  admin: {
    id: "demo-admin",
    name: "WedPlan Admin",
    email: "admin@wedplan.demo",
    image: "https://i.pravatar.cc/160?img=8",
    role: "admin",
  },
}

const SessionContext = React.createContext<SessionContextValue | null>(null)

const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange)
  window.addEventListener("storage", onStoreChange)

  return () => {
    listeners.delete(onStoreChange)
    window.removeEventListener("storage", onStoreChange)
  }
}

function getSnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? ""
  } catch {
    return ""
  }
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT
}

function isRole(value: unknown): value is UserRole {
  return value === "customer" || value === "vendor" || value === "admin"
}

function parseUser(raw: string): SessionUser | null {
  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as Partial<SessionUser> | null
    if (!parsed || !isRole(parsed.role) || !parsed.id || !parsed.email) {
      return null
    }

    return {
      id: parsed.id,
      name: parsed.name || parsed.email,
      email: parsed.email,
      image: parsed.image,
      role: parsed.role,
      businessName: parsed.businessName,
      subscriptionPlan: parsed.subscriptionPlan,
    }
  } catch {
    return null
  }
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const raw = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const isLoading = raw === SERVER_SNAPSHOT
  const user = React.useMemo(() => (isLoading ? null : parseUser(raw)), [isLoading, raw])

  const signInAs = React.useCallback((role: UserRole) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_USERS[role]))
    emit()
  }, [])

  const signOut = React.useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY)
    emit()
  }, [])

  const value = React.useMemo<SessionContextValue>(
    () => ({ user, isLoading, signInAs, signOut }),
    [user, isLoading, signInAs, signOut]
  )

  return <SessionContext value={value}>{children}</SessionContext>
}

export function useSession() {
  const context = React.useContext(SessionContext)

  if (!context) {
    throw new Error("useSession must be used within a SessionProvider")
  }

  return context
}
