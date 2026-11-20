"use client"

import Link from "next/link"
import { LayoutDashboard, LogOut, Settings } from "lucide-react"
import { cn } from "cn"

import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { DASHBOARD_HREF, PROFILE_HREF } from "@/lib/nav"
import { ROLE_LABELS, useSession } from "@/lib/session"

import { UserAvatar } from "./user-avatar"
import { UserMenu } from "./user-menu"

export function DesktopAuth() {
  const { user, isLoading } = useSession()

  if (isLoading) {
    return (
      <div className="flex items-center gap-2" aria-hidden="true">
        <Skeleton className="h-8 w-16 rounded-lg" />
        <Skeleton className="h-8 w-20 rounded-lg" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex items-center gap-1">
        <Link href="/sign-in" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          Sign In
        </Link>
        <Link href="/sign-up" className={buttonVariants({ size: "sm" })}>
          Sign Up
        </Link>
      </div>
    )
  }

  return <UserMenu />
}

const mobileItemClass =
  "flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

export function MobileAuth({ onNavigate }: { onNavigate: () => void }) {
  const { user, isLoading, signOut } = useSession()

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2" aria-hidden="true">
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-2">
        <Link
          href="/sign-in"
          onClick={onNavigate}
          className={buttonVariants({ variant: "outline", size: "lg", className: "w-full" })}
        >
          Sign In
        </Link>
        <Link
          href="/sign-up"
          onClick={onNavigate}
          className={buttonVariants({ size: "lg", className: "w-full" })}
        >
          Sign Up
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="mb-2 flex items-center gap-3 rounded-lg bg-muted/60 p-2.5">
        <UserAvatar user={user} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <p className="mt-0.5 text-[0.65rem] font-semibold tracking-wide text-primary uppercase">
            {ROLE_LABELS[user.role]}
          </p>
        </div>
      </div>

      <Link href={DASHBOARD_HREF} onClick={onNavigate} className={cn(mobileItemClass, "text-foreground hover:bg-muted")}>
        <LayoutDashboard className="size-4 text-muted-foreground" aria-hidden="true" />
        Dashboard
      </Link>
      <Link href={PROFILE_HREF} onClick={onNavigate} className={cn(mobileItemClass, "text-foreground hover:bg-muted")}>
        <Settings className="size-4 text-muted-foreground" aria-hidden="true" />
        Profile settings
      </Link>
      <button
        type="button"
        onClick={() => {
          signOut()
          onNavigate()
        }}
        className={cn(mobileItemClass, "text-destructive hover:bg-destructive/10")}
      >
        <LogOut className="size-4" aria-hidden="true" />
        Log out
      </button>
    </div>
  )
}
