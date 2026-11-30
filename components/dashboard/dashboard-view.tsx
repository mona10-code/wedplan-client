"use client"

import { useEffect, useState } from "react"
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
  Users,
} from "lucide-react"
import { toast } from "sonner"

import { UserAvatar } from "@/components/layout/user-avatar"
import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { authFetch } from "@/lib/api-client"
import { DASHBOARD_NAV } from "@/lib/dashboard-nav"
import { ROLE_LABELS, type SessionUser } from "@/lib/session"
import { useRequireAuth } from "@/lib/use-require-auth"
import { cn } from "@/lib/utils"

const ROLE_INTROS = {
  customer: "Track your bookings and find the vendors who will make your day unforgettable.",
  vendor: "Manage your listings, respond to couples and keep your business growing.",
  admin: "Keep WedPlan trustworthy by reviewing vendors and overseeing the marketplace.",
} as const

type VendorStats = {
  totalServices: number
  activeServices: number
  pendingServices: number
  pendingBookings: number
  acceptedBookings: number
  totalBookings: number
  subscriptionPlan: string
}

type CustomerStats = {
  totalBookings: number
  pendingBookings: number
  acceptedBookings: number
}

type AdminStats = {
  totalUsers: number
  totalVendors: number
  totalServices: number
  pendingServices: number
  totalBookings: number
  totalTransactions: number
  revenue: number
}

/**
 * Role entry point for `/dashboard`. Each role gets its own live overview; the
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

  if (user.role === "admin") {
    return <AdminOverview />
  }

  return <CustomerOverview user={user} />
}

/* -------------------------------------------------------------------------- */
/* Shared                                                                     */
/* -------------------------------------------------------------------------- */

function useApiStats<T>(endpoint: string) {
  const [stats, setStats] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const response = await authFetch(endpoint)

        if (!response.ok) {
          if (!cancelled) {
            toast.error("We could not load your dashboard statistics.")
          }
          return
        }

        const data = (await response.json()) as T
        if (!cancelled) {
          setStats(data)
        }
      } catch {
        if (!cancelled) {
          toast.error("Network error while loading your dashboard.")
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [endpoint])

  return { stats, isLoading }
}

type StatItem = {
  title: string
  value: string | number | undefined
  icon: typeof Package
  color: string
}

function StatsGrid({ stats, isLoading }: { stats: StatItem[]; isLoading: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className={cn("size-5", stat.color)} aria-hidden="true" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <div className="text-2xl font-bold">{stat.value ?? 0}</div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function PageIntro({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-1 text-muted-foreground">{description}</p>
    </div>
  )
}

function QuickActions({ role }: { role: "customer" | "vendor" | "admin" }) {
  const links = DASHBOARD_NAV[role].filter((item) => item.href !== "/dashboard")

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick actions</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {links.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(buttonVariants({ variant: "outline" }), "justify-start")}
          >
            <item.icon className="mr-2 size-4" aria-hidden="true" />
            {item.title}
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* Vendor                                                                     */
/* -------------------------------------------------------------------------- */

function VendorOverview() {
  const { stats, isLoading } = useApiStats<VendorStats>("/api/dashboard/vendor-stats")
  const isPremium = stats?.subscriptionPlan === "premium"

  const cards: StatItem[] = [
    {
      title: "Total Services",
      value: stats?.totalServices,
      icon: Package,
      color: "text-blue-500",
    },
    {
      title: "Active Services",
      value: stats?.activeServices,
      icon: CheckCircle2,
      color: "text-green-500",
    },
    {
      title: "Pending Bookings",
      value: stats?.pendingBookings,
      icon: Clock,
      color: "text-yellow-500",
    },
    {
      title: "Accepted Bookings",
      value: stats?.acceptedBookings,
      icon: CalendarCheck,
      color: "text-purple-500",
    },
  ]

  return (
    <div className="space-y-8">
      <PageIntro
        title="Dashboard Overview"
        description="Welcome back! Here's what's happening with your services today."
      />

      <StatsGrid stats={cards} isLoading={isLoading} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gem className="size-5 text-primary" aria-hidden="true" />
              Subscription Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              {isLoading ? (
                <Skeleton className="h-8 w-32" />
              ) : (
                <p className="text-2xl font-semibold capitalize">
                  {stats?.subscriptionPlan ?? "free"} Plan
                </p>
              )}
              <p className="mt-1 text-sm text-muted-foreground">
                {isPremium
                  ? "You have unlimited access to publish services."
                  : "You can publish up to 3 active services. Upgrade to Premium for unlimited services and promotional benefits."}
              </p>
            </div>
            {!isLoading && !isPremium ? (
              <Link
                href="/dashboard/subscription"
                className={cn(buttonVariants(), "w-full sm:w-auto")}
              >
                Upgrade to Premium
              </Link>
            ) : null}
          </CardContent>
        </Card>

        <QuickActions role="vendor" />
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Customer                                                                   */
/* -------------------------------------------------------------------------- */

function CustomerOverview({ user }: { user: SessionUser }) {
  const { stats, isLoading } = useApiStats<CustomerStats>("/api/dashboard/customer-stats")
  const firstName = user.name.split(" ")[0]

  const cards: StatItem[] = [
    {
      title: "Total Bookings",
      value: stats?.totalBookings,
      icon: CalendarHeart,
      color: "text-blue-500",
    },
    {
      title: "Pending Requests",
      value: stats?.pendingBookings,
      icon: Clock,
      color: "text-yellow-500",
    },
    {
      title: "Confirmed Bookings",
      value: stats?.acceptedBookings,
      icon: CalendarCheck,
      color: "text-green-500",
    },
  ]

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

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={cn("size-5", stat.color)} aria-hidden="true" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <div className="text-2xl font-bold">{stat.value ?? 0}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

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
          </dl>

          {user.blocked ? (
            <p className="mt-4 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              This account is blocked. Contact support if you believe this is a mistake.
            </p>
          ) : null}
        </section>

        <QuickActions role="customer" />
      </div>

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
          className={cn(buttonVariants({ size: "sm" }), "shrink-0")}
        >
          Browse services
          <ArrowRight className="ml-1 size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Admin                                                                      */
/* -------------------------------------------------------------------------- */

function AdminOverview() {
  const { stats, isLoading } = useApiStats<AdminStats>("/api/dashboard/admin-stats")

  const cards: StatItem[] = [
    {
      title: "Total Users",
      value: stats?.totalUsers,
      icon: Users,
      color: "text-blue-500",
    },
    {
      title: "Total Services",
      value: stats?.totalServices,
      icon: Package,
      color: "text-green-500",
    },
    {
      title: "Pending Services",
      value: stats?.pendingServices,
      icon: Clock,
      color: "text-yellow-500",
    },
    {
      title: "Transactions",
      value: stats?.totalTransactions,
      icon: Gem,
      color: "text-purple-500",
    },
  ]

  return (
    <div className="space-y-8">
      <PageIntro
        title="Admin Overview"
        description="Platform statistics and quick actions."
      />

      <StatsGrid stats={cards} isLoading={isLoading} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gem className="size-5 text-primary" aria-hidden="true" />
              Platform revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-2xl font-bold">
                ${(stats?.revenue ?? 0).toFixed(2)}
              </p>
            )}
            <p className="mt-1 text-sm text-muted-foreground">
              {stats?.totalVendors ?? 0} vendors · {stats?.totalBookings ?? 0} bookings
            </p>
          </CardContent>
        </Card>

        <QuickActions role="admin" />
      </div>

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
        <Link
          href="/dashboard/services"
          className={cn(buttonVariants({ size: "sm" }), "shrink-0")}
        >
          Review services
          <ArrowRight className="ml-1 size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  )
}
