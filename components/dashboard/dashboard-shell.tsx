"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"

import { UserAvatar } from "@/components/layout/user-avatar"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { canAccessDashboardPath } from "@/lib/dashboard-nav"
import { ROLE_LABELS, type SessionUser } from "@/lib/session"
import { useRequireAuth } from "@/lib/use-require-auth"

import { DashboardNavLinks } from "./dashboard-nav-links"

function SidebarIdentity({ user }: { user: SessionUser }) {
  return (
    <div className="flex items-center gap-3 border-b pb-4">
      <UserAvatar user={user} />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="gap-8 lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <div className="space-y-4 rounded-2xl border bg-card p-4">
            <div className="flex items-center gap-3 border-b pb-4">
              <Skeleton className="size-9 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-9 w-full rounded-xl" />
            ))}
          </div>
        </div>

        <div className="space-y-4" aria-hidden="true">
          <Skeleton className="h-3.5 w-24 lg:h-4 lg:w-32" />
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useRequireAuth()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  if (isLoading || !user) {
    return <DashboardSkeleton />
  }

  const canAccess = canAccessDashboardPath(user.role, pathname)
  const closeMobileNav = () => setMobileOpen(false)

  const sidebar = (
    <div className="flex flex-col gap-4">
      <SidebarIdentity user={user} />
      <Badge variant="secondary" className="w-fit">
        {ROLE_LABELS[user.role]}
      </Badge>
      <DashboardNavLinks role={user.role} onNavigate={closeMobileNav} />
    </div>
  )

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border bg-card p-4">{sidebar}</div>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 flex items-center justify-between gap-3 lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
              >
                <Menu className="size-4" aria-hidden="true" />
                Dashboard menu
              </SheetTrigger>

              <SheetContent side="left" className="w-[min(20rem,85vw)] gap-0 p-0">
                <SheetHeader className="border-b p-4 pr-12">
                  <SheetTitle className="font-display text-lg">Dashboard</SheetTitle>
                  <SheetDescription className="sr-only">
                    Switch between your WedPlan dashboard sections.
                  </SheetDescription>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto p-4">{sidebar}</div>
              </SheetContent>
            </Sheet>

            <Badge variant="outline">{ROLE_LABELS[user.role]}</Badge>
          </div>

          {canAccess ? (
            <div className="space-y-8">{children}</div>
          ) : (
            <div className="flex flex-col items-center rounded-2xl border bg-card px-6 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
                <ShieldAlert className="size-5 text-destructive" aria-hidden="true" />
              </span>
              <h1 className="mt-4 font-display text-xl font-semibold">You don&apos;t have access</h1>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                This page belongs to a different account type. Switch back to your own dashboard to
                continue.
              </p>
              <Link href="/dashboard" className={cn(buttonVariants({ size: "sm" }), "mt-5")}>
                Back to overview
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
