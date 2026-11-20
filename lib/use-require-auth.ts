"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"

import { useSession } from "./session"

/**
 * Client-side guard for dashboard/profile routes.
 * The Express API will still enforce roles server-side - this only keeps the UI honest.
 */
export function useRequireAuth() {
  const { user, isLoading } = useSession()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`)
    }
  }, [isLoading, user, pathname, router])

  return { user, isLoading }
}
