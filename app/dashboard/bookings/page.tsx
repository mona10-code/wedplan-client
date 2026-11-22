"use client";

import { useState } from "react";
import { 
  CalendarHeart, 
  User, 
  Calendar, 
  MapPin, 
  MessageSquare, 
  Check, 
  X, 
  Clock, 
  CheckCircle2, 
  XCircle 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { useRequireAuth } from "@/lib/use-require-auth";

// ডেমো ডাটা
const initialBookings = [
  {
    id: "B-1001",
    customerName: "Sarah Ahmed",
    customerEmail: "sarah@example.com",
    serviceName: "Premium Wedding Photography",
    eventDate: "2026-12-15",
    eventLocation: "Radisson Blu, Dhaka",
    message: "We need full day coverage for the wedding and reception. Please let us know if you have a team.",
    status: "pending",
  },
  {
    id: "B-1002",
    customerName: "Rahat Khan",
    customerEmail: "rahat@example.com",
    serviceName: "Luxury Wedding Venue",
    eventDate: "2026-11-20",
    eventLocation: "Cox's Bazar",
    message: "Looking for a 2-day booking for the main event.",
    status: "accepted",
  },
];

export default function BookingsPage() {
  const { user } = useRequireAuth();
  const [bookings, setBookings] = useState(initialBookings);

  if (!user) {
    return null;
  }

  const isVendor = user.role === "vendor";

  const handleStatusChange = (id: string, newStatus: "accepted" | "rejected" | "cancelled") => {
    setBookings(bookings.map((b) => 
      b.id === id ? { ...b, status: newStatus } : b
    ));
    
    if (newStatus === "accepted") toast.success("Booking request accepted!");
    if (newStatus === "rejected") toast.error("Booking request rejected.");
    if (newStatus === "cancelled") toast.success("Booking cancelled.");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20"><CheckCircle2 className="mr-1 size-3" /> Accepted</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20"><Clock className="mr-1 size-3" /> Pending</Badge>;
      case "rejected":
        return <Badge className="bg-red-500/10 text-red-500 hover:bg-red-500/20"><XCircle className="mr-1 size-3" /> Rejected</Badge>;
      case "cancelled":
        return <Badge className="bg-gray-500/10 text-gray-500 hover:bg-gray-500/20"><XCircle className="mr-1 size-3" /> Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      {/* এআই এর হেডার */}
      <DashboardPageHeader
        eyebrow={isVendor ? "Booking requests" : "My bookings"}
        title={isVendor ? "Requests from couples" : "Your bookings"}
        description={
          isVendor
            ? "Accept or decline pending requests. Confirmed bookings move to your accepted list."
            : "Every service you book, with its status and event details, lives here."
        }
      />

      {/* কন্ডিশনাল রেন্ডারিং: ডাটা না থাকলে এম্পটি স্টেট, থাকলে কার্ড */}
      {bookings.length === 0 ? (
        <EmptyState
          icon={CalendarHeart}
          title={isVendor ? "No booking requests yet" : "No bookings yet"}
          description={
            isVendor
              ? "When a couple books one of your services the request will appear here for you to accept or decline."
              : "Browse the marketplace and send your first booking request. It will show up here with a pending status."
          }
        />
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => (
            <Card key={booking.id} className="overflow-hidden">
              <CardHeader className="bg-muted/30 pb-4 border-b">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <CardTitle className="text-lg text-primary">{booking.serviceName}</CardTitle>
                    <p className="text-xs text-muted-foreground">Request ID: {booking.id}</p>
                  </div>
                  <div>{getStatusBadge(booking.status)}</div>
                </div>
              </CardHeader>
              
              <CardContent className="pt-6 grid gap-6 sm:grid-cols-2">
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-foreground">Customer Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="size-4 text-primary" />
                      <span className="font-medium text-foreground">{booking.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="size-4 text-center text-primary text-xs font-bold">@</span>
                      {booking.customerEmail}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-foreground">Event Details</h4>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="size-4 text-primary" />
                      {new Date(booking.eventDate).toLocaleDateString('en-US', { 
                        year: 'numeric', month: 'long', day: 'numeric' 
                      })}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="size-4 text-primary" />
                      {booking.eventLocation}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2 bg-muted/50 p-4 rounded-lg border">
                  <h4 className="font-semibold text-sm flex items-center gap-2 mb-2 text-foreground">
                    <MessageSquare className="size-4 text-primary" /> Customer Message
                  </h4>
                  <p className="text-sm text-muted-foreground italic">"{booking.message}"</p>
                </div>
              </CardContent>

              {/* ভেন্ডর হলে Accept/Reject অপশন দেখাবে */}
              {isVendor && booking.status === "pending" && (
                <CardFooter className="bg-muted/30 border-t pt-4 flex justify-end gap-3">
                  <Button 
                    variant="outline" 
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => handleStatusChange(booking.id, "rejected")}
                  >
                    <X className="mr-2 size-4" /> Reject
                  </Button>
                  <Button 
                    className="bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => handleStatusChange(booking.id, "accepted")}
                  >
                    <Check className="mr-2 size-4" /> Accept
                  </Button>
                </CardFooter>
              )}

              {/* কাস্টমার হলে Pending থাকা অবস্থায় Cancel অপশন দেখাবে */}
              {!isVendor && booking.status === "pending" && (
                <CardFooter className="bg-muted/30 border-t pt-4 flex justify-end gap-3">
                  <Button 
                    variant="outline" 
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => handleStatusChange(booking.id, "cancelled")}
                  >
                    <X className="mr-2 size-4" /> Cancel Request
                  </Button>
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}