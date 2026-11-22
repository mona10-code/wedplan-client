"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  Clock,
  CheckCircle2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { useRequireAuth } from "@/lib/use-require-auth";

// ডেমো ডাটা (পরে সার্ভার থেকে আসল ডাটা আনবো)
const initialServices = [
  {
    id: "1",
    name: "Premium Wedding Photography",
    category: "Photography",
    price: 1200,
    status: "approved",
  },
  {
    id: "2",
    name: "Luxury Wedding Venue",
    category: "Venue",
    price: 5000,
    status: "pending",
  },
  {
    id: "3",
    name: "Floral Decoration Package",
    category: "Decoration",
    price: 800,
    status: "rejected",
  },
];

/**
 * `/dashboard/services` means different things per role: vendors manage their
 * own listings here, admins use it as the review queue. The route guard in
 * `DashboardShell` allows both roles, so the page itself picks the view.
 */
export default function ServicesPage() {
  const { user } = useRequireAuth();

  if (!user) {
    return null;
  }

  return user.role === "admin" ? <AdminServicesView /> : <VendorServicesView />;
}

/* -------------------------------------------------------------------------- */
/* Vendor: my listings                                                        */
/* -------------------------------------------------------------------------- */

function VendorServicesView() {
  const [services, setServices] = useState(initialServices);

  // সার্ভিসের স্ট্যাটাস অনুযায়ী ব্যাজ রেন্ডার করার হেল্পার
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20"><CheckCircle2 className="mr-1 size-3" /> Approved</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20"><Clock className="mr-1 size-3" /> Pending</Badge>;
      case "rejected":
        return <Badge className="bg-red-500/10 text-red-500 hover:bg-red-500/20"><XCircle className="mr-1 size-3" /> Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleDelete = (id: string) => {
    // আপাতত শুধু UI থেকে সরাচ্ছি, পরে আসল API কল যোগ হবে
    setServices(services.filter((s) => s.id !== id));
    toast.success("Service deleted successfully");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-semibold tracking-tight">My Services</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage all the services you have listed on WedPlan.
          </p>
        </div>
        <Link href="/dashboard/services/add">
          <Button className="w-full sm:w-auto">
            <Plus className="mr-2 size-4" /> Add New Service
          </Button>
        </Link>
      </div>

      {/* Services Table */}
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Service Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No services found. Add your first service!
                </TableCell>
              </TableRow>
            ) : (
              services.map((service) => (
                <TableRow key={service.id}>
                  <TableCell className="font-medium">{service.name}</TableCell>
                  <TableCell>{service.category}</TableCell>
                  <TableCell>${service.price}</TableCell>
                  <TableCell>{getStatusBadge(service.status)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => toast("View feature coming soon!")}>
                          <Eye className="mr-2 size-4" /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast("Edit feature coming soon!")}>
                          <Pencil className="mr-2 size-4" /> Edit Service
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-destructive focus:text-destructive"
                          onClick={() => handleDelete(service.id)}
                        >
                          <Trash2 className="mr-2 size-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Admin: review queue                                                        */
/* -------------------------------------------------------------------------- */

function AdminServicesView() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Moderation"
        title="Review Services"
        description="Approve or reject vendor listings before they appear in the public marketplace."
      />

      <EmptyState
        icon={ShieldCheck}
        title="Nothing to review yet"
        description="New vendor submissions will appear here for approval. The review queue connects to the live API in the next step."
      />
    </div>
  );
}
