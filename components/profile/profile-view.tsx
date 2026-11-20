"use client"

import { cn } from "cn"

import { PlaceholderPage } from "@/components/layout/placeholder-page"
import { UserAvatar } from "@/components/layout/user-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { ROLE_LABELS } from "@/lib/session"
import { useRequireAuth } from "@/lib/use-require-auth"

export function ProfileView() {
  const { user, isLoading } = useRequireAuth()

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl space-y-4" aria-hidden="true">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="mt-8 h-48 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const rows: { label: string; value: string; capitalize?: boolean }[] = [
    { label: "Full name", value: user.name },
    { label: "Email", value: user.email },
    { label: "Account role", value: ROLE_LABELS[user.role] },
    ...(user.businessName ? [{ label: "Business name", value: user.businessName }] : []),
    ...(user.role === "vendor"
      ? [{ label: "Subscription plan", value: user.subscriptionPlan ?? "free", capitalize: true }]
      : []),
  ]

  return (
    <PlaceholderPage
      eyebrow="Profile settings"
      title="Your profile"
      description="Name, photo and account details will be editable here. Role and subscription status stay read-only so they can only change through the server."
    >
      <div className="rounded-2xl border bg-card p-6">
        <div className="flex items-center gap-3 border-b pb-5">
          <UserAvatar user={user} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <dl className="divide-y">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">{row.label}</dt>
              <dd
                className={cn(
                  "truncate text-sm font-medium text-foreground",
                  row.capitalize && "capitalize"
                )}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-5 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
          Editing is disabled until the profile update endpoint is connected.
        </p>
      </div>
    </PlaceholderPage>
  )
}
