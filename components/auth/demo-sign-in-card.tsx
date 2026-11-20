"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"

import { UserAvatar } from "@/components/layout/user-avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ROLE_LABELS, useSession, type UserRole } from "@/lib/session"

const DEMO_OPTIONS: { role: UserRole; label: string; hint: string }[] = [
  {
    role: "customer",
    label: "Continue as Customer",
    hint: "Browse services, book vendors and track your bookings.",
  },
  {
    role: "vendor",
    label: "Continue as Vendor",
    hint: "Publish services and respond to booking requests.",
  },
  {
    role: "admin",
    label: "Continue as Admin",
    hint: "Review services, users and platform transactions.",
  },
]

export function DemoSignInCard() {
  const { user, isLoading, signInAs, signOut } = useSession()
  const router = useRouter()

  if (isLoading) {
    return (
      <div className="space-y-3" aria-hidden="true">
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    )
  }

  if (user) {
    return (
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <UserAvatar user={user} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          You are signed in as a {ROLE_LABELS[user.role]}. The navbar has already switched to
          your account menu.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link href="/dashboard" className={buttonVariants({ className: "sm:flex-1" })}>
            Open dashboard
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Button variant="outline" onClick={signOut}>
            Log out
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {DEMO_OPTIONS.map((option) => (
        <button
          key={option.role}
          type="button"
          onClick={() => {
            signInAs(option.role)
            router.push("/dashboard")
          }}
          className="group flex w-full items-center justify-between gap-4 rounded-xl border bg-card p-4 text-left transition-colors outline-none hover:border-primary/40 hover:bg-accent/60 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span>
            <span className="block text-sm font-medium text-foreground">{option.label}</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">{option.hint}</span>
          </span>
          <ArrowRight
            className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  )
}
