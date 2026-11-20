"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "cn"

import { isNavActive, type NavItem } from "@/lib/nav"

type NavLinkProps = {
  item: NavItem
  variant?: "desktop" | "mobile"
  className?: string
  onNavigate?: () => void
}

export function NavLink({
  item,
  variant = "desktop",
  className,
  onNavigate,
}: NavLinkProps) {
  const pathname = usePathname()
  const active = isNavActive(pathname, item.href)

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-lg font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        variant === "desktop"
          ? cn(
              "relative text-sm",
              active
                ? "text-foreground after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:rounded-full after:bg-primary"
                : "text-muted-foreground hover:text-foreground"
            )
          : cn(
              "block px-3 py-2.5 text-base",
              active
                ? "bg-primary/10 text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            ),
        className
      )}
    >
      {item.title}
    </Link>
  )
}
