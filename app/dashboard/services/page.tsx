"use client"

import { ShieldCheck, Store } from "lucide-react"

import { EmptyState } from "@/components/dashboard/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { useRequireAuth } from "@/lib/use-require-auth"

export default function ServicesPage() {
  const { user } = useRequireAuth()

  if (!user) {
    return null
  }

  if (user.role === "admin") {
    return (
      <div className="space-y-8">
        <DashboardPageHeader
          eyebrow="Marketplace"
          title="Review services"
          description="Every new listing is submitted as pending. Approve it to publish it, or reject it with a reason."
        />

        <EmptyState
          icon={ShieldCheck}
          title="Nothing waiting for review"
          description="New vendor submissions will appear here so you can approve or reject them before couples can book."
        />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Your business"
        title="My services"
        description="Add packages, upload photos and keep pricing current. New services stay pending until an admin approves them."
      />

      <EmptyState
        icon={Store}
        title="No services listed yet"
        description="Your published and pending services will appear here. Free vendors can have up to 3 active services at a time."
      />
    </div>
  )
}
