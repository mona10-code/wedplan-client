import {
  CalendarHeart,
  CreditCard,
  LayoutDashboard,
  Search,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import type { UserRole } from "./session"

export type DashboardNavItem = {
  title: string
  href: string
  icon: LucideIcon
  /** Only highlight when the path matches exactly (used for the overview). */
  exact?: boolean
}

/**
 * Sidebar links per role. The same URL can mean different things for different
 * roles (`/dashboard/services` is "my listings" for a vendor and "review queue"
 * for an admin), so the pages themselves branch on the session role.
 */
export const DASHBOARD_NAV: Record<UserRole, DashboardNavItem[]> = {
  customer: [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
    { title: "My Bookings", href: "/dashboard/bookings", icon: CalendarHeart },
    { title: "Browse Services", href: "/services", icon: Search },
  ],
  vendor: [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
    { title: "My Services", href: "/dashboard/services", icon: Store },
    { title: "Booking Requests", href: "/dashboard/bookings", icon: CalendarHeart },
    { title: "Subscription", href: "/dashboard/subscription", icon: CreditCard },
  ],
  admin: [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
    { title: "Users", href: "/dashboard/users", icon: Users },
    { title: "Review Services", href: "/dashboard/services", icon: ShieldCheck },
    { title: "Transactions", href: "/dashboard/transactions", icon: CreditCard },
  ],
}

export function isDashboardNavActive(pathname: string, item: DashboardNavItem) {
  if (item.exact) {
    return pathname === item.href
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

/** Keeps each role inside its own dashboard area. `/profile` is shared. */
export function canAccessDashboardPath(role: UserRole, pathname: string) {
  if (pathname === "/profile" || pathname.startsWith("/profile/")) {
    return true
  }

  return DASHBOARD_NAV[role].some((item) => isDashboardNavActive(pathname, item))
}
