import { 
  Package, 
  CheckCircle2, 
  Clock, 
  CalendarCheck, 
  Gem 
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  // আপাতত আমরা ডেমো ডাটা দেখাচ্ছি, পরের ধাপে সার্ভার থেকে আসল ডাটা আনবো
  const stats = [
    { title: "Total Services", value: "5", icon: Package, color: "text-blue-500" },
    { title: "Active Services", value: "3", icon: CheckCircle2, color: "text-green-500" },
    { title: "Pending Bookings", value: "2", icon: Clock, color: "text-yellow-500" },
    { title: "Accepted Bookings", value: "8", icon: CalendarCheck, color: "text-purple-500" },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-semibold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1">Welcome back! Here's what's happening with your services today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`size-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Subscription & Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Subscription Plan Card */}
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gem className="size-5 text-primary" />
              Subscription Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-2xl font-semibold capitalize">Free Plan</p>
              <p className="text-sm text-muted-foreground mt-1">
                You can publish up to 3 active services. Upgrade to Premium for unlimited services and promotional benefits.
              </p>
            </div>
            <Button className="w-full sm:w-auto">Upgrade to Premium</Button>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button variant="outline" className="justify-start">
              <Package className="mr-2 size-4" /> Add a New Service
            </Button>
            <Button variant="outline" className="justify-start">
              <Clock className="mr-2 size-4" /> Review Pending Bookings
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}