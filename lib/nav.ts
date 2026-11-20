export type NavItem = {
  title: string
  href: string
}

/**
 * Single source of truth for the public navigation links.
 * Both the desktop bar and the mobile sheet render from this list.
 */
export const NAV_LINKS: NavItem[] = [
  { title: "Home", href: "/" },
  { title: "Browse Services", href: "/services" },
]

export const DASHBOARD_HREF = "/dashboard"
export const PROFILE_HREF = "/profile"

export function isNavActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/"
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}
