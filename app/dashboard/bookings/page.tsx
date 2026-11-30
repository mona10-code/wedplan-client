"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  CalendarHeart,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  MessageSquare,
  User,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { authFetch } from "@/lib/api-client";
import { useRequireAuth } from "@/lib/use-require-auth";

type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";

type Booking = {
  _id: string;
  serviceTitle?: string;
  serviceImage?: string | null;
  servicePrice?: number | null;
  customerName?: string;
  customerEmail?: string;
  eventDate?: string;
  eventLocation?: string;
  message?: string;
  status: BookingStatus;
};

function StatusBadge({ status }: { status: BookingStatus }) {
  switch (status) {
    case "accepted":
      return (
        <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20">
          <CheckCircle2 className="mr-1 size-3" aria-hidden="true" /> Accepted
        </Badge>
      );
    case "pending":
      return (
        <Badge className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20">
          <Clock className="mr-1 size-3" aria-hidden="true" /> Pending
        </Badge>
      );
    case "rejected":
      return (
        <Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/20">
          <XCircle className="mr-1 size-3" aria-hidden="true" /> Rejected
        </Badge>
      );
    case "cancelled":
      return (
        <Badge variant="outline" className="text-muted-foreground">
          <XCircle className="mr-1 size-3" aria-hidden="true" /> Cancelled
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export default function BookingsPage() {
  const { user } = useRequireAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  const isVendor = user?.role === "vendor";

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    const fetchBookings = async () => {
      try {
        const endpoint = isVendor
          ? "/api/bookings/vendor"
          : "/api/bookings/customer";

        const response = await authFetch(endpoint);

        if (!response.ok) {
          toast.error("Could not load bookings.");
          return;
        }

        const data = await response.json();

        if (!cancelled) {
          setBookings(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) {
          toast.error("Network error while loading bookings.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchBookings();

    return () => {
      cancelled = true;
    };
  }, [user, isVendor]);

  const handleStatusChange = async (
    id: string,
    newStatus: "accepted" | "rejected" | "cancelled"
  ) => {
    setActionId(id);

    try {
      const response = await authFetch(`/api/bookings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        toast.error(data.error || "Could not update the booking.");
        return;
      }

      setBookings((current) =>
        current.map((booking) =>
          booking._id === id ? { ...booking, status: newStatus } : booking
        )
      );

      if (newStatus === "accepted") toast.success("Booking accepted.");
      if (newStatus === "rejected") toast.success("Booking rejected.");
      if (newStatus === "cancelled") toast.success("Booking cancelled.");
    } catch {
      toast.error("Network error.");
    } finally {
      setActionId(null);
    }
  };

  if (!user) {
    return null;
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

      {isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-52 w-full rounded-xl" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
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
              <CardHeader className="border-b bg-muted/30 pb-4">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 items-center gap-3">
                    {booking.serviceImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={booking.serviceImage}
                        alt=""
                        className="size-12 shrink-0 rounded-lg object-cover"
                      />
                    ) : null}
                    <div className="min-w-0 space-y-1">
                      <CardTitle className="truncate text-lg text-primary">
                        {booking.serviceTitle || "Service booking"}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground">
                        Request ID: ...{booking._id?.slice(-6)}
                        {booking.servicePrice != null
                          ? ` · $${booking.servicePrice}`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>
              </CardHeader>

              <CardContent className="grid gap-6 pt-6 sm:grid-cols-2">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground">
                    {isVendor ? "Customer information" : "Vendor"}
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="size-4 text-primary" aria-hidden="true" />
                      <span className="font-medium text-foreground">
                        {isVendor
                          ? booking.customerName || "Customer"
                          : booking.serviceTitle || "WedPlan vendor"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="size-4 text-center text-xs font-bold text-primary">
                        @
                      </span>
                      {isVendor
                        ? booking.customerEmail || "email unavailable"
                        : booking.customerEmail || user.email}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground">
                    Event details
                  </h4>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="size-4 text-primary" aria-hidden="true" />
                      {booking.eventDate
                        ? new Date(booking.eventDate).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                        : "Date not provided"}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="size-4 text-primary" aria-hidden="true" />
                      {booking.eventLocation || "Location not provided"}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border bg-muted/50 p-4 sm:col-span-2">
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                    <MessageSquare className="size-4 text-primary" aria-hidden="true" />
                    Message
                  </h4>
                  <p className="text-sm italic text-muted-foreground">
                    &ldquo;{booking.message || "No message provided."}&rdquo;
                  </p>
                </div>
              </CardContent>

              {booking.status === "pending" ? (
                <CardFooter className="flex justify-end gap-3 border-t bg-muted/30 pt-4">
                  {!isVendor ? (
                    <Button
                      variant="outline"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      disabled={actionId === booking._id}
                      onClick={() =>
                        handleStatusChange(booking._id, "cancelled")
                      }
                    >
                      {actionId === booking._id ? (
                        <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <X className="mr-2 size-4" aria-hidden="true" />
                      )}
                      Cancel request
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        className="text-destructive hover:bg-destructive/10"
                        disabled={actionId === booking._id}
                        onClick={() =>
                          handleStatusChange(booking._id, "rejected")
                        }
                      >
                        {actionId === booking._id ? (
                          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <X className="mr-2 size-4" aria-hidden="true" />
                        )}
                        Reject
                      </Button>
                      <Button
                        className="bg-green-600 text-white hover:bg-green-700"
                        disabled={actionId === booking._id}
                        onClick={() =>
                          handleStatusChange(booking._id, "accepted")
                        }
                      >
                        {actionId === booking._id ? (
                          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Check className="mr-2 size-4" aria-hidden="true" />
                        )}
                        Accept
                      </Button>
                    </>
                  )}
                </CardFooter>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
