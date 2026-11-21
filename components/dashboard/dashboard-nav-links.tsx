"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Settings } from "lucide-react"
import { cn } from "cn"

import { PROFILE_HREF } from "@/lib/nav"
import { ROLE_LABELS, type UserRole } from "@/lib/session"
import { DASHBOARD_NAV, isDashboardNavActive } from "@/lib/dashboard-nav"

type DashboardNavLinksProps = {
  role: UserRole
  onNavigate?: () => void
}

export function DashboardNavLinks({ role, onNavigate }: DashboardNavLinksProps) {
  const pathname = usePathname()
  const profileActive = pathname === PROFILE_HREF

  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      <p className="px-3 pb-2 text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
        {ROLE_LABELS[role]} workspace
      </p>

      {DASHBOARD_NAV[role].map((item) => {
        const Icon = item.icon
        const active = isDashboardNavActive(pathname, item)

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
              active
                ? "bg-primary/10 font-medium text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.title}</span>
          </Link>
        )
      })}

      <div className="my-2 border-t" />

      <Link
        href={PROFILE_HREF}
        onClick={onNavigate}
        aria-current={profileActive ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
          profileActive
            ? "bg-primary/10 font-medium text-primary"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <Settings className="size-4 shrink-0" aria-hidden="true" />
        <span className="truncate">Profile Settings</span>
      </Link>
    </nav>
  )
}
