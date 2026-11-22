import { DashboardView } from "@/components/dashboard/dashboard-view"

/**
 * `/dashboard` renders a different overview for each role. The component reads
 * the role from the Better Auth session, so a customer can never be shown a
 * vendor overview by accident.
 */
export default function DashboardPage() {
  return <DashboardView />
}
