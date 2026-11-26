"use client";

import { useState, useEffect } from "react";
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
  XCircle,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { useRequireAuth } from "@/lib/use-require-auth";

export default function BookingsPage() {
  const { user } = useRequireAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ১. API থেকে ডাটা লোড করা
  useEffect(() => {
    if (!user) return;

    const fetchBookings = async () => {
      try {
        const endpoint = user.role === "vendor" ? "/api/bookings/vendor" : "/api/bookings/customer";
        
        const res = await fetch(endpoint, {
           credentials: "include" 
        });
        
        if (res.ok) {
          const data = await res.json();
          
          // ⚠️ সেফটি চেক: ডাটা আসলেই অ্যারে কিনা
          if (Array.isArray(data)) {
            setBookings(data);
          } else {
            console.error("API did not return an array. It returned:", data);
            setBookings([]); // খালি অ্যারে সেট করে দিলাম
          }
        } else {
          setBookings([]);
          toast.error("Failed to load bookings.");
        }
      } catch (error) {
        console.error("Failed to fetch bookings", error);
        setBookings([]);
        toast.error("Network error while loading bookings.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookings();
  }, [user]);

  // ২. স্ট্যাটাস আপডেট করা (Accept/Reject/Cancel)
  const handleStatusChange = async (id: string, newStatus: "accepted" | "rejected" | "cancelled") => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        setBookings(bookings.map((b) => 
          b._id === id ? { ...b, status: newStatus } : b
        ));
        
        if (newStatus === "accepted") toast.success("Booking request accepted!");
        if (newStatus === "rejected") toast.error("Booking request rejected.");
        if (newStatus === "cancelled") toast.success("Booking cancelled.");
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to update status");
      }
    } catch (error) {
       toast.error("Network error");
    }
  };

  // ৩. স্ট্যাটাস ব্যাজ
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

  // ৪. অথেনটিকেশন চেক
  if (!user) {
    return null;
  }

  const isVendor = user.role === "vendor";

  // ৫. লোডিং স্টেট
  if (isLoading) {
    return (
      <div className="flex flex-col h-[60vh] items-center justify-center gap-4">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading bookings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow={isVendor ? "Booking requests" : "My bookings"}
        title={isVendor ? "Requests from couples" : "Your bookings"}
        description={
          isVendor
            ? "Accept or decline pending requests. Confirmed bookings move to your accepted list."
            : "Every service you book, with its status and event details, lives here."
        }
      />

      {/* ডাটা না থাকলে এম্পটি স্টেট */}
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
            <Card key={booking._id} className="overflow-hidden">
              <CardHeader className="bg-muted/30 pb-4 border-b">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <CardTitle className="text-lg text-primary">
                      Service Booking
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Request ID: ...{booking._id?.slice(-6)}
                    </p>
                  </div>
                  <div>{getStatusBadge(booking.status)}</div>
                </div>
              </CardHeader>
              
              <CardContent className="pt-6 grid gap-6 sm:grid-cols-2">
                {/* Customer Info */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-foreground">Customer Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="size-4 text-primary" />
                      <span className="font-medium text-foreground">{booking.customerName || "Customer"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="size-4 text-center text-primary text-xs font-bold">@</span>
                      {booking.customerEmail || "email@example.com"}
                    </div>
                  </div>
                </div>

                {/* Event Details */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-foreground">Event Details</h4>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="size-4 text-primary" />
                      {booking.eventDate ? new Date(booking.eventDate).toLocaleDateString('en-US', { 
                        year: 'numeric', month: 'long', day: 'numeric' 
                      }) : "Date not provided"}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="size-4 text-primary" />
                      {booking.eventLocation || "Location not provided"}
                    </div>
                  </div>
                </div>

                {/* Message */}
                <div className="sm:col-span-2 bg-muted/50 p-4 rounded-lg border">
                  <h4 className="font-semibold text-sm flex items-center gap-2 mb-2 text-foreground">
                    <MessageSquare className="size-4 text-primary" /> Customer Message
                  </h4>
                  <p className="text-sm text-muted-foreground italic">
                    "{booking.message || "No message provided."}"
                  </p>
                </div>
              </CardContent>

              {/* Action Buttons (শুধুমাত্র Pending থাকলে দেখাবে) */}
              {booking.status === "pending" && (
                <CardFooter className="bg-muted/30 border-t pt-4 flex justify-end gap-3">
                  
                  {/* কাস্টমার হলে Cancel বাটন */}
                  {!isVendor && (
                    <Button 
                      variant="outline" 
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => handleStatusChange(booking._id, "cancelled")}
                    >
                      <X className="mr-2 size-4" /> Cancel Request
                    </Button>
                  )}

                  {/* ভেন্ডর হলে Reject এবং Accept বাটন */}
                  {isVendor && (
                    <>
                      <Button 
                        variant="outline" 
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleStatusChange(booking._id, "rejected")}
                      >
                        <X className="mr-2 size-4" /> Reject
                      </Button>
                      <Button 
                        className="bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => handleStatusChange(booking._id, "accepted")}
                      >
                        <Check className="mr-2 size-4" /> Accept
                      </Button>
                    </>
                  )}
                  
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}