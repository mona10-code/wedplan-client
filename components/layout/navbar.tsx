import { NAV_LINKS } from "@/lib/nav"

import { BrandLogo } from "./brand-logo"
import { NavLink } from "./nav-link"
import { DesktopAuth } from "./nav-auth"
import { MobileNav } from "./mobile-nav"

export function Navbar() {
  return (
    <div className="flex w-full items-center gap-4">
      <BrandLogo />

      <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
        {NAV_LINKS.map((item) => (
          <NavLink key={item.href} item={item} className="px-3 py-2" />
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <div className="hidden lg:flex">
          <DesktopAuth />
        </div>
        <MobileNav />
      </div>
    </div>
  )
}
