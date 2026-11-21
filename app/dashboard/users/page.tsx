"use client"

import { Users } from "lucide-react"

import { EmptyState } from "@/components/dashboard/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { useRequireAuth } from "@/lib/use-require-auth"

export default function UsersPage() {
  const { user } = useRequireAuth()

  if (!user) {
    return null
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Administration"
        title="Manage users"
        description="Search every account on WedPlan, review their role and block or unblock access when needed."
      />

      <EmptyState
        icon={Users}
        title="No users to show"
        description="Customer, vendor and admin accounts will be listed here with their role and status so you can block or restore access."
      />
    </div>
  )
}
