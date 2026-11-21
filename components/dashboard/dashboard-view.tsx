"use client"

import Link from "next/link"
import { ArrowRight, CalendarHeart, CreditCard, Settings, ShieldCheck, Store } from "lucide-react"
import { cn } from "cn"

import { UserAvatar } from "@/components/layout/user-avatar"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { DASHBOARD_NAV } from "@/lib/dashboard-nav"
import { ROLE_LABELS } from "@/lib/session"
import { useRequireAuth } from "@/lib/use-require-auth"

const ROLE_INTROS = {
  customer: "Track your bookings and find the vendors who will make your day unforgettable.",
  vendor: "Manage your listings, respond to couples and keep your business growing.",
  admin: "Keep WedPlan trustworthy by reviewing vendors and overseeing the marketplace.",
} as const

export function DashboardView() {
  const { user } = useRequireAuth()

  if (!user) {
    return null
  }

  const firstName = user.name.split(" ")[0]
  const quickLinks = DASHBOARD_NAV[user.role].filter((item) => item.href !== "/dashboard")

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow={`${ROLE_LABELS[user.role]} dashboard`}
        title={`Welcome back, ${firstName}`}
        description={ROLE_INTROS[user.role]}
        actions={
          <Link
            href="/profile"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
          >
            <Settings className="size-4" aria-hidden="true" />
            Profile settings
          </Link>
        }
      />

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border bg-card p-5">
          <h2 className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            Your account
          </h2>

          <div className="mt-4 flex items-center gap-3">
            <UserAvatar user={user} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{user.name}</p>
              <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <dl className="mt-5 space-y-3 border-t pt-4 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Account type</dt>
              <dd>
                <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
              </dd>
            </div>

            {user.businessName ? (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Business</dt>
                <dd className="truncate font-medium text-foreground">{user.businessName}</dd>
              </div>
            ) : null}

            {user.role === "vendor" ? (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Subscription</dt>
                <dd className="font-medium text-foreground capitalize">{user.subscriptionPlan}</dd>
              </div>
            ) : null}
          </dl>

          {user.blocked ? (
            <p className="mt-4 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              This account is blocked. Contact support if you believe this is a mistake.
            </p>
          ) : null}
        </section>

        <section className="rounded-2xl border bg-card p-5">
          <h2 className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            Jump back in
          </h2>

          <div className="mt-4 space-y-2">
            {quickLinks.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-2.5 transition-colors hover:border-border hover:bg-muted/60"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="size-4 text-primary" aria-hidden="true" />
                    </span>
                    <span className="truncate text-sm font-medium text-foreground">
                      {item.title}
                    </span>
                  </span>
                  <ArrowRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              )
            })}
          </div>
        </section>
      </div>

      <RoleCallout role={user.role} plan={user.subscriptionPlan} />
    </div>
  )
}

function RoleCallout({
  role,
  plan,
}: {
  role: "customer" | "vendor" | "admin"
  plan: "free" | "premium"
}) {
  if (role === "customer") {
    return (
      <section className="flex flex-col gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <CalendarHeart className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold">Find your perfect vendors</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse photographers, venues and florists, then send a booking request in seconds.
            </p>
          </div>
        </div>
        <Link href="/services" className={cn(buttonVariants({ size: "sm" }), "shrink-0")}>
          Browse services
        </Link>
      </section>
    )
  }

  if (role === "vendor") {
    return (
      <section className="flex flex-col gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          {plan === "free" ? (
            <CreditCard className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          ) : (
            <Store className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          )}
          <div>
            <h2 className="font-display text-lg font-semibold">
              {plan === "free" ? "You're on the free plan" : "Premium vendor"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {plan === "free"
                ? "Free vendors can publish up to 3 active services. Upgrade any time for unlimited listings."
                : "Your listings are unlimited. Keep your availability and pricing up to date."}
            </p>
          </div>
        </div>
        <Link
          href={plan === "free" ? "/dashboard/subscription" : "/dashboard/services"}
          className={cn(buttonVariants({ size: "sm" }), "shrink-0")}
        >
          {plan === "free" ? "Compare plans" : "Manage services"}
        </Link>
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <h2 className="font-display text-lg font-semibold">Keep the marketplace safe</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            New vendor listings wait for approval. Review them before couples can book.
          </p>
        </div>
      </div>
      <Link href="/dashboard/services" className={cn(buttonVariants({ size: "sm" }), "shrink-0")}>
        Review services
      </Link>
    </section>
  )
}
