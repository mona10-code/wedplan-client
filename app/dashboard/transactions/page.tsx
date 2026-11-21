"use client"

import { CreditCard } from "lucide-react"

import { EmptyState } from "@/components/dashboard/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { useRequireAuth } from "@/lib/use-require-auth"

export default function TransactionsPage() {
  const { user } = useRequireAuth()

  if (!user) {
    return null
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Administration"
        title="Transactions"
        description="A record of every subscription payment and booking transaction processed through WedPlan."
      />

      <EmptyState
        icon={CreditCard}
        title="No transactions yet"
        description="Completed payments will appear here with the customer, vendor, amount and date."
      />
    </div>
  )
}
