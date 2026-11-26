"use client";

import { useState, useEffect } from "react";
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Eye,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useRequireAuth } from "@/lib/use-require-auth";

export default function ServicesPage() {
  const { user } = useRequireAuth();
  const [services, setServices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState<string | null>(null);

  // API থেকে সার্ভিস লোড করা (পরে সার্ভারে আলাদা এন্ডপয়েন্ট বানাবো)
  useEffect(() => {
    if (!user) return;

   const fetchServices = async () => {
      try {
        // অ্যাডমিন হলে /admin এন্ডপয়েন্টে যাবে, নাহলে /vendor বা / এ যাবে
        const endpoint = user?.role === "admin" 
            ? "/api/services/admin" 
            : user?.role === "vendor" 
                ? "/api/services/vendor" 
                : "/api/services";

        const res = await fetch(endpoint, { credentials: "include" });
        
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setServices(data);
          } else {
            setServices([]);
          }
        }
      } catch (error) {
        console.error("Fetch error:", error);
        setServices([]);
        toast.error("Network error while fetching services.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchServices();
  }, [user]);

  // অ্যাডমিন Approved/Rejected করার ফাংশন (আসল API কল)
  const handleAdminAction = async (id: string, status: "approved" | "rejected") => {
    setIsActionLoading(id);
    try {
      // সার্ভারের /review এন্ডপয়েন্টে রিকোয়েস্ট পাঠাচ্ছি
      const res = await fetch(`/api/services/${id}/review`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // Better Auth এর কুকি পাঠানোর জন্য
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        // সফল হলে UI আপডেট করছি
        setServices(services.map(s => s._id === id ? { ...s, status } : s));
        toast.success(`Service ${status} successfully!`);
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Action failed");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setIsActionLoading(null);
    }
  };

  if (!user) return null;
  const isAdmin = user.role === "admin";

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-semibold tracking-tight">
          {isAdmin ? "Review Services" : "My Services"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isAdmin ? "Review and approve vendor services." : "Manage your listed services."}
        </p>
      </div>

      <div className="grid gap-4">
        {services.length === 0 ? (
          <div className="text-center p-12 border rounded-xl bg-card text-muted-foreground">
            No services found.
          </div>
        ) : (
          services.map((service) => (
            <Card key={service._id}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-lg text-primary">{service.serviceName}</CardTitle>
                  <p className="text-xs text-muted-foreground">Vendor ID: {service.vendorId?.slice(-6)}</p>
                </div>
                <Badge variant={service.status === 'approved' ? 'default' : service.status === 'pending' ? 'secondary' : 'destructive'}>
                  {service.status}
                </Badge>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">{service.description}</p>
                <div className="mt-4 flex gap-4 text-sm font-medium">
                  <span>Price: ${service.price}</span>
                  <span>Category: {service.category}</span>
                </div>
              </CardContent>
              {isAdmin && service.status === "pending" && (
                <CardFooter className="bg-muted/30 border-t pt-4 flex justify-end gap-3">
                  <Button 
                    variant="outline" 
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => handleAdminAction(service._id, "rejected")}
                    disabled={isActionLoading === service._id}
                  >
                    {isActionLoading === service._id ? <Loader2 className="mr-2 size-4 animate-spin" /> : <XCircle className="mr-2 size-4" />} Reject
                  </Button>
                  <Button 
                    className="bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => handleAdminAction(service._id, "approved")}
                    disabled={isActionLoading === service._id}
                  >
                    {isActionLoading === service._id ? <Loader2 className="mr-2 size-4 animate-spin" /> : <CheckCircle2 className="mr-2 size-4" />} Approve
                  </Button>
                </CardFooter>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}