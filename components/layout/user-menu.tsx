"use client"

import Link from "next/link"
import { ChevronDown, LayoutDashboard, LogOut, Settings } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DASHBOARD_HREF, PROFILE_HREF } from "@/lib/nav"
import { ROLE_LABELS, useSession } from "@/lib/session"

import { UserAvatar } from "./user-avatar"

export function UserMenu() {
  const { user, signOut } = useSession()

  if (!user) {
    return null
  }

  const firstName = user.name.split(" ")[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="group flex items-center gap-2 rounded-full border border-transparent p-0.5 pr-1.5 outline-none transition-colors hover:border-border hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 data-[popup-open]:border-border data-[popup-open]:bg-muted/60"
      >
        <UserAvatar user={user} />
        <span className="hidden max-w-24 truncate text-sm font-medium xl:block">{firstName}</span>
        <ChevronDown
          className="size-3.5 text-muted-foreground transition-transform duration-200 group-data-[popup-open]:rotate-180"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1.5">
            <span className="block truncate text-sm font-medium text-foreground">{user.name}</span>
            <span className="block truncate text-xs font-normal text-muted-foreground">{user.email}</span>
            <span className="mt-1.5 inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide text-primary uppercase">
              {ROLE_LABELS[user.role]}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href={DASHBOARD_HREF} />}>
            <LayoutDashboard aria-hidden="true" />
            Dashboard
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href={PROFILE_HREF} />}>
            <Settings aria-hidden="true" />
            Profile settings
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" onClick={signOut}>
          <LogOut aria-hidden="true" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
