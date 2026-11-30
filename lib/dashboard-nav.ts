import {
  CalendarHeart,
  CreditCard,
  LayoutDashboard,
  Receipt,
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

const ALL_ROLES: UserRole[] = ["customer", "vendor", "admin"]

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
    { title: "Billing History", href: "/dashboard/transactions", icon: Receipt },
  ],
  admin: [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
    { title: "Users", href: "/dashboard/users", icon: Users },
    { title: "Review Services", href: "/dashboard/services", icon: ShieldCheck },
    { title: "Transactions", href: "/dashboard/transactions", icon: CreditCard },
  ],
}

type RouteRule = {
  match: string
  roles: UserRole[]
  exact?: boolean
}

/**
 * Explicit access rules for dashboard routes.
 *
 * Access is declared here instead of being inferred from the sidebar, because
 * a role can hold a link to a route another role also sees. The longest
 * matching prefix wins, so `/dashboard/services/add` can stay vendor-only even
 * though admins may open `/dashboard/services`.
 */
const DASHBOARD_ROUTE_RULES: RouteRule[] = [
  { match: "/dashboard", roles: ALL_ROLES, exact: true },
  { match: "/dashboard/bookings", roles: ["customer", "vendor"] },
  { match: "/dashboard/services/add", roles: ["vendor"] },
  { match: "/dashboard/services", roles: ["vendor", "admin"] },
  { match: "/dashboard/subscription", roles: ["vendor"] },
  { match: "/dashboard/users", roles: ["admin"] },
  { match: "/dashboard/transactions", roles: ["vendor", "admin"] },
]

export function isDashboardNavActive(pathname: string, item: DashboardNavItem) {
  if (item.exact) {
    return pathname === item.href
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

function matchesRule(pathname: string, rule: RouteRule) {
  if (rule.exact) {
    return pathname === rule.match
  }

  return pathname === rule.match || pathname.startsWith(`${rule.match}/`)
}

/** Keeps each role inside its own dashboard area. `/profile` is shared. */
export function canAccessDashboardPath(role: UserRole, pathname: string) {
  if (pathname === "/profile" || pathname.startsWith("/profile/")) {
    return true
  }

  const rule = DASHBOARD_ROUTE_RULES.filter((candidate) => matchesRule(pathname, candidate)).sort(
    (a, b) => b.match.length - a.match.length
  )[0]

  return rule ? rule.roles.includes(role) : false
}
