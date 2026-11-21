"use client"

import { CalendarHeart } from "lucide-react"

import { EmptyState } from "@/components/dashboard/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { useRequireAuth } from "@/lib/use-require-auth"

export default function BookingsPage() {
  const { user } = useRequireAuth()

  if (!user) {
    return null
  }

  const isVendor = user.role === "vendor"

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow={isVendor ? "Booking requests" : "My bookings"}
        title={isVendor ? "Requests from couples" : "Your bookings"}
        description={
          isVendor
            ? "Accept or decline pending requests. Confirmed bookings move to your accepted list."
            : "Every service you book, with its status and event details, lives here."
        }
      />

      <EmptyState
        icon={CalendarHeart}
        title={isVendor ? "No booking requests yet" : "No bookings yet"}
        description={
          isVendor
            ? "When a couple books one of your services the request will appear here for you to accept or decline."
            : "Browse the marketplace and send your first booking request. It will show up here with a pending status."
        }
      />
    </div>
  )
}
