"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Briefcase, 
  CalendarCheck, 
  Users, 
  CreditCard,
  Heart,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  role: "customer" | "vendor" | "admin";
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  // রোল অনুযায়ী লিংকগুলো ঠিক হবে
  const getLinks = () => {
    const commonLinks = [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "Profile Settings", href: "/profile", icon: Settings },
    ];

    if (role === "vendor") {
      return [
        ...commonLinks,
        { name: "My Services", href: "/dashboard/services", icon: Briefcase },
        { name: "Booking Requests", href: "/dashboard/bookings", icon: CalendarCheck },
        { name: "Subscription", href: "/dashboard/subscription", icon: CreditCard },
      ];
    }

    if (role === "admin") {
      return [
        ...commonLinks,
        { name: "Manage Users", href: "/dashboard/users", icon: Users },
        { name: "Review Services", href: "/dashboard/services", icon: Briefcase },
        { name: "Transactions", href: "/dashboard/transactions", icon: CreditCard },
      ];
    }

    // Customer default
    return [
      ...commonLinks,
      { name: "My Bookings", href: "/dashboard/bookings", icon: Heart },
    ];
  };

  const links = getLinks();

  return (
    <aside className="w-64 flex-col border-r bg-muted/20 hidden md:flex min-h-[calc(100vh-4rem)]">
      <div className="flex flex-col gap-2 p-4 pt-8">
        <p className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          {role} Menu
        </p>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          
          return (
            <Link
              key={link.name}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive 
                  ? "bg-primary text-primary-foreground" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {link.name}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}