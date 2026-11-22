"use client"

import Link from "next/link"
import {
  ArrowRight,
  CalendarCheck,
  CalendarHeart,
  CheckCircle2,
  Clock,
  Gem,
  Package,
  Settings,
  ShieldCheck,
  Store,
} from "lucide-react"
import { cn } from "cn"

import { UserAvatar } from "@/components/layout/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { DASHBOARD_NAV } from "@/lib/dashboard-nav"
import { ROLE_LABELS, type SessionUser } from "@/lib/session"
import { useRequireAuth } from "@/lib/use-require-auth"

const ROLE_INTROS = {
  customer: "Track your bookings and find the vendors who will make your day unforgettable.",
  vendor: "Manage your listings, respond to couples and keep your business growing.",
  admin: "Keep WedPlan trustworthy by reviewing vendors and overseeing the marketplace.",
} as const

/**
 * Role entry point for `/dashboard`. Each role gets its own overview; the
 * sidebar is rendered by `DashboardShell` from the same session role, so the
 * two can never disagree.
 */
export function DashboardView() {
  const { user } = useRequireAuth()

  if (!user) {
    return null
  }

  if (user.role === "vendor") {
    return <VendorOverview />
  }

  return <StandardOverview user={user} />
}

/* -------------------------------------------------------------------------- */
/* Vendor                                                                     */
/* -------------------------------------------------------------------------- */

function VendorOverview() {
  const stats = [
    { title: "Total Services", value: "5", icon: Package, color: "text-blue-500" },
    { title: "Active Services", value: "3", icon: CheckCircle2, color: "text-green-500" },
    { title: "Pending Bookings", value: "2", icon: Clock, color: "text-yellow-500" },
    { title: "Accepted Bookings", value: "8", icon: CalendarCheck, color: "text-purple-500" },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Dashboard Overview</h1>
        <p className="mt-1 text-muted-foreground">
          Welcome back! Here&apos;s what&apos;s happening with your services today.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={cn("size-5", stat.color)} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gem className="size-5 text-primary" />
              Subscription Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-2xl font-semibold capitalize">Free Plan</p>
              <p className="mt-1 text-sm text-muted-foreground">
                You can publish up to 3 active services. Upgrade to Premium for unlimited services
                and promotional benefits.
              </p>
            </div>
            <Button className="w-full sm:w-auto" render={<Link href="/dashboard/subscription" />}>
              Upgrade to Premium
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button variant="outline" className="justify-start" render={<Link href="/dashboard/services/add" />}>
              <Package className="mr-2 size-4" /> Add a New Service
            </Button>
            <Button variant="outline" className="justify-start" render={<Link href="/dashboard/bookings" />}>
              <Clock className="mr-2 size-4" /> Review Pending Bookings
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Customer + Admin                                                           */
/* -------------------------------------------------------------------------- */

function StandardOverview({ user }: { user: SessionUser }) {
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
            className={cn(
              "inline-flex h-8 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium shadow-sm transition-colors hover:bg-muted"
            )}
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

      <RoleCallout role={user.role} />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Callout                                                                    */
/* -------------------------------------------------------------------------- */

function RoleCallout({ role }: { role: "customer" | "vendor" | "admin" }) {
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
        <Link
          href="/services"
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Browse services
        </Link>
      </section>
    )
  }

  if (role === "vendor") {
    return (
      <section className="flex flex-col gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Store className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold">Grow your business</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Keep your listings and availability current so couples can book with confidence.
            </p>
          </div>
        </div>
        <Link
          href="/dashboard/services"
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Manage services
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
            New vendor listings wait for list approval. Review them before couples can book.
          </p>
        </div>
      </div>
      <Link
        href="/dashboard/services"
        className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Review services
      </Link>
    </section>
  )
}
