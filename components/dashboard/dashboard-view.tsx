"use client"

import { CalendarHeart, Gem, ShieldCheck, Sparkles } from "lucide-react"

import { PlaceholderPage } from "@/components/layout/placeholder-page"
import { Skeleton } from "@/components/ui/skeleton"
import { ROLE_LABELS } from "@/lib/session"
import { useRequireAuth } from "@/lib/use-require-auth"

export function DashboardView() {
  const { user, isLoading } = useRequireAuth()

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl space-y-4" aria-hidden="true">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="mt-8 h-32 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const firstName = user.name.split(" ")[0]

  return (
    <PlaceholderPage
      eyebrow={`${ROLE_LABELS[user.role]} dashboard`}
      title={`Welcome back, ${firstName}`}
      description="This is the placeholder shell for your dashboard. The role-based sidebar, statistics cards and data tables will replace it once the API is connected."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            Account role
          </div>
          <p className="mt-2 font-display text-2xl font-semibold">{ROLE_LABELS[user.role]}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Role checks will also be enforced by the Express API.
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {user.role === "customer" ? (
              <CalendarHeart className="size-4 text-primary" aria-hidden="true" />
            ) : (
              <Gem className="size-4 text-primary" aria-hidden="true" />
            )}
            {user.role === "vendor" ? "Subscription" : "Profile"}
          </div>
          <p className="mt-2 font-display text-2xl font-semibold capitalize">
            {user.role === "vendor" ? (user.subscriptionPlan ?? "free") : "Complete"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {user.role === "vendor"
              ? "Free plans can publish up to 3 active services."
              : "Update your details from profile settings."}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Next up:</span> dashboard sidebar, overview
          statistics and role-specific routes.
        </p>
      </div>
    </PlaceholderPage>
  )
}
