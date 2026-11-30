"use client"

import { clearStoredJwt } from "@/lib/api-client";

import * as React from "react"

import { authClient } from "./auth-client"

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
  subscriptionPlan: SubscriptionPlan
  blocked: boolean
}

type RawSessionUser = {
  id: string
  name: string
  email: string
  image?: string | null
  role?: string | null
  businessName?: string | null
  subscriptionPlan?: string | null
  blocked?: boolean | null
}

function toRole(value: string | null | undefined): UserRole {
  const role = typeof value === "string" ? value.trim().toLowerCase() : ""

  return role === "vendor" || role === "admin" ? role : "customer"
}

function toPlan(value: string | null | undefined): SubscriptionPlan {
  return value === "premium" ? "premium" : "free"
}

/**
 * The single source of truth for the signed-in user across the app.
 *
 * `authClient.useSession()` subscribes to Better Auth's shared store, so the
 * navbar, dashboard and guards all update the moment a user signs in or out -
 * no page reload required.
 */
export function useSession() {
  const { data, isPending } = authClient.useSession()

  const raw = data?.user as RawSessionUser | undefined

  const user = React.useMemo<SessionUser | null>(() => {
    if (!raw) {
      return null
    }

    return {
      id: raw.id,
      name: raw.name,
      email: raw.email,
      image: raw.image ?? undefined,
      role: toRole(raw.role),
      businessName: raw.businessName ?? undefined,
      subscriptionPlan: toPlan(raw.subscriptionPlan),
      blocked: raw.blocked ?? false,
    }
  }, [raw])

  const signOut = React.useCallback(async () => {
    clearStoredJwt()
    await authClient.signOut()
  }, [])

  return { user, isLoading: isPending, signOut }
}
