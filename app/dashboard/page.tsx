"use client";

import { useState, useEffect } from "react";
import { 
  Package, 
  CheckCircle2, 
  Clock, 
  CalendarCheck, 
  Gem,
  Users,
  Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";

export default function DashboardPage() {
  const { data: session } = authClient.useSession();
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session?.user) return;

    const fetchStats = async () => {
      try {
        const role = (session.user as any).role;
        const endpoint = role === "admin" ? "/api/dashboard/admin-stats" : "/api/dashboard/vendor-stats";
        
        const res = await fetch(endpoint, { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Failed to fetch stats");
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [session]);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!stats) return null;

  const role = (session?.user as any)?.role;

  // অ্যাডমিনের জন্য আলাদা কার্ড
  if (role === "admin") {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-semibold tracking-tight">Admin Overview</h1>
          <p className="text-muted-foreground mt-1">Platform statistics and quick actions.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Users" value={stats.totalUsers} icon={Users} color="text-blue-500" />
          <StatCard title="Total Services" value={stats.totalServices} icon={Package} color="text-green-500" />
          <StatCard title="Pending Services" value={stats.pendingServices} icon={Clock} color="text-yellow-500" />
          <StatCard title="Transactions" value={stats.totalTransactions} icon={Gem} color="text-purple-500" />
        </div>
      </div>
    );
  }

  // ভেন্ডরের জন্য কার্ড
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-semibold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1">Welcome back! Here's what's happening with your services today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Services" value={stats.totalServices} icon={Package} color="text-blue-500" />
        <StatCard title="Active Services" value={stats.activeServices} icon={CheckCircle2} color="text-green-500" />
        <StatCard title="Pending Bookings" value={stats.pendingBookings} icon={Clock} color="text-yellow-500" />
        <StatCard title="Accepted Bookings" value={stats.acceptedBookings} icon={CalendarCheck} color="text-purple-500" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gem className="size-5 text-primary" /> Subscription Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-2xl font-semibold capitalize">{stats.subscriptionPlan} Plan</p>
              <p className="text-sm text-muted-foreground mt-1">
                {stats.subscriptionPlan === 'premium' 
                  ? "You have unlimited access to publish services." 
                  : "You can publish up to 3 active services. Upgrade to Premium for unlimited services."}
              </p>
            </div>
            {stats.subscriptionPlan !== 'premium' && (
              <Link href="/dashboard/subscription">
                <Button className="w-full sm:w-auto">Upgrade to Premium</Button>
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Link href="/dashboard/services/add">
              <Button variant="outline" className="w-full justify-start">
                <Package className="mr-2 size-4" /> Add a New Service
              </Button>
            </Link>
            <Link href="/dashboard/bookings">
              <Button variant="outline" className="w-full justify-start">
                <Clock className="mr-2 size-4" /> Review Pending Bookings
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// রিইউজেবল স্ট্যাট কার্ড কম্পোনেন্ট
function StatCard({ title, value, icon: Icon, color }: { title: string, value: string | number, icon: any, color: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className={`size-5 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}