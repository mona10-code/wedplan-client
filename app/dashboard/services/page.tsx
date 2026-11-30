"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { authFetch } from "@/lib/api-client";
import { useRequireAuth } from "@/lib/use-require-auth";

type ServiceStatus = "pending" | "approved" | "rejected";

type Service = {
  _id: string;
  serviceName: string;
  category: string;
  description?: string;
  price: number;
  location?: string;
  images?: string[];
  status: ServiceStatus;
  vendorId?: string;
  vendorName?: string;
};

const STATUS_VARIANTS: Record<ServiceStatus, "default" | "secondary" | "destructive"> = {
  approved: "default",
  pending: "secondary",
  rejected: "destructive",
};

const FILTERS = ["All", "Pending", "Approved", "Rejected"] as const;

export default function ServicesPage() {
  const { user } = useRequireAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");

  const isAdmin = user?.role === "admin";
  const isVendor = user?.role === "vendor";

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    const fetchServices = async () => {
      try {
        const endpoint = isAdmin
          ? "/api/services/admin"
          : isVendor
            ? "/api/services/vendor"
            : "/api/services";

        const response = await authFetch(endpoint);

        if (!response.ok) {
          toast.error("We could not load services.");
          return;
        }

        const data = await response.json();

        if (!cancelled) {
          setServices(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) {
          toast.error("Network error while fetching services.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchServices();

    return () => {
      cancelled = true;
    };
  }, [user, isAdmin, isVendor]);

  const visibleServices = useMemo(() => {
    if (filter === "All") {
      return services;
    }

    return services.filter(
      (service) => service.status === filter.toLowerCase()
    );
  }, [services, filter]);

  const handleAdminAction = async (
    id: string,
    status: Extract<ServiceStatus, "approved" | "rejected">
  ) => {
    setActionLoading(id);

    try {
      const response = await authFetch(`/api/services/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        toast.error(data.error || "Could not update the service.");
        return;
      }

      setServices((current) =>
        current.map((service) =>
          service._id === id ? { ...service, status } : service
        )
      );
      toast.success(`Service ${status}.`);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const id = deleteTarget._id;
    setActionLoading(id);

    try {
      const response = await authFetch(`/api/services/${id}`, {
        method: "DELETE",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        toast.error(data.error || "Could not delete the service.");
        return;
      }

      setServices((current) =>
        current.filter((service) => service._id !== id)
      );
      toast.success("Service deleted.");
      setDeleteTarget(null);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setActionLoading(null);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            {isAdmin ? "Review Services" : "My Services"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isAdmin
              ? "Approve or reject vendor listings before couples can book them."
              : "Manage the services couples can book from your business."}
          </p>
        </div>

        {isVendor ? (
          <Link href="/dashboard/services/add">
            <Button className="gap-2">
              <Plus className="size-4" aria-hidden="true" /> Add service
            </Button>
          </Link>
        ) : null}
      </div>

      {isAdmin ? (
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((option) => (
            <Button
              key={option}
              type="button"
              size="sm"
              variant={filter === option ? "default" : "outline"}
              onClick={() => setFilter(option)}
            >
              {option}
            </Button>
          ))}
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : visibleServices.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <p className="font-medium">
            {filter === "All"
              ? "No services found."
              : `No ${filter.toLowerCase()} services.`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {isVendor
              ? "Add your first service to start receiving booking requests."
              : isAdmin
                ? "Vendor submissions will appear here for review."
                : "Approved services will appear here."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {visibleServices.map((service) => (
            <Card key={service._id} className="overflow-hidden">
              <div className="flex flex-col gap-4 sm:flex-row">
                {service.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.images[0]}
                    alt={service.serviceName}
                    className="h-40 w-full object-cover sm:h-auto sm:w-48"
                  />
                ) : null}

                <div className="min-w-0 flex-1">
                  <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
                    <div className="min-w-0">
                      <CardTitle className="truncate text-lg text-primary">
                        {service.serviceName}
                      </CardTitle>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {isAdmin ? service.vendorName : service.category}
                        {service.location ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="ml-2 size-3" aria-hidden="true" />
                            {service.location}
                          </span>
                        ) : null}
                      </p>
                    </div>

                    <Badge variant={STATUS_VARIANTS[service.status]}>
                      {service.status === "pending" ? (
                        <Clock className="mr-1 size-3" aria-hidden="true" />
                      ) : service.status === "approved" ? (
                        <CheckCircle2 className="mr-1 size-3" aria-hidden="true" />
                      ) : (
                        <XCircle className="mr-1 size-3" aria-hidden="true" />
                      )}
                      {service.status}
                    </Badge>
                  </CardHeader>

                  <CardContent className="pb-4">
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {service.description || "No description provided."}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium">
                      <span>${service.price}</span>
                      <span className="text-muted-foreground">
                        {service.category}
                      </span>
                    </div>
                  </CardContent>

                  <CardFooter className="flex flex-wrap justify-end gap-2 border-t bg-muted/30 pt-3">
                    <Link href={`/services/${service._id}`}>
                      <Button variant="ghost" size="sm" className="gap-1">
                        <Eye className="size-4" aria-hidden="true" /> View
                      </Button>
                    </Link>

                    {isVendor ? (
                      <>
                        <Link href={`/dashboard/services/add?edit=${service._id}`}>
                          <Button variant="outline" size="sm" className="gap-1">
                            <Pencil className="size-4" aria-hidden="true" /> Edit
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 text-destructive hover:bg-destructive/10"
                          disabled={actionLoading === service._id}
                          onClick={() => setDeleteTarget(service)}
                        >
                          <Trash2 className="size-4" aria-hidden="true" /> Delete
                        </Button>
                      </>
                    ) : null}

                    {isAdmin && service.status === "pending" ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 text-destructive hover:bg-destructive/10"
                          disabled={actionLoading === service._id}
                          onClick={() =>
                            handleAdminAction(service._id, "rejected")
                          }
                        >
                          {actionLoading === service._id ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <XCircle className="size-4" aria-hidden="true" />
                          )}
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          className="gap-1 bg-green-600 text-white hover:bg-green-700"
                          disabled={actionLoading === service._id}
                          onClick={() =>
                            handleAdminAction(service._id, "approved")
                          }
                        >
                          {actionLoading === service._id ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="size-4" aria-hidden="true" />
                          )}
                          Approve
                        </Button>
                      </>
                    ) : null}
                  </CardFooter>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this service?</DialogTitle>
            <DialogDescription>
              {deleteTarget?.serviceName} will be removed permanently. Existing
              bookings keep their snapshot, but couples can no longer book it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={Boolean(actionLoading)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={Boolean(actionLoading)}
            >
              {actionLoading ? (
                <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="mr-2 size-4" aria-hidden="true" />
              )}
              Delete service
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
