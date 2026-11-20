"use client"

import * as React from "react"
import { Menu } from "lucide-react"
import { cn } from "cn"

import { buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { NAV_LINKS } from "@/lib/nav"

import { BrandLogo } from "./brand-logo"
import { NavLink } from "./nav-link"
import { MobileAuth } from "./nav-auth"

export function MobileNav() {
  const [open, setOpen] = React.useState(false)
  const close = React.useCallback(() => setOpen(false), [])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Open navigation menu"
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "lg:hidden")}
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>

      <SheetContent side="right" className="w-[min(20rem,85vw)] gap-0 p-0">
        <SheetHeader className="flex-row items-center border-b p-4 pr-12">
          <SheetTitle className="sr-only">WedPlan navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Browse WedPlan pages and manage your account.
          </SheetDescription>
          <BrandLogo onNavigate={close} />
        </SheetHeader>

        <nav aria-label="Mobile" className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {NAV_LINKS.map((item) => (
            <NavLink key={item.href} item={item} variant="mobile" onNavigate={close} />
          ))}
        </nav>

        <div className="border-t p-3">
          <MobileAuth onNavigate={close} />
        </div>
      </SheetContent>
    </Sheet>
  )
}
