"use client";

import { useState, useEffect } from "react";
import { 
  MoreHorizontal, 
  ShieldAlert, 
  ShieldCheck, 
  User, 
  Mail, 
  Loader2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuGroup, // ⚠️ এই ইমপোর্টটা নতুন যোগ করা হয়েছে
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export default function ManageUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // ১. API থেকে ইউজার লোড করা
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/admin/users", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setUsers(data);
        } else {
          toast.error("Failed to load users.");
        }
      } catch (error) {
        toast.error("Network error.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // ২. ব্লক/আনব্লক করার ফাংশন (আসল API কল)
  const toggleBlockStatus = async (id: string, currentStatus: boolean) => {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/admin/users/${id}/block`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isBlocked: !currentStatus }),
      });

      if (res.ok) {
        setUsers(users.map((u) => u._id === id ? { ...u, isBlocked: !currentStatus } : u));
        toast.success(`User ${!currentStatus ? 'blocked' : 'unblocked'} successfully.`);
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to update status.");
      }
    } catch (error) {
      toast.error("Network error.");
    } finally {
      setActionLoading(null);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "vendor": return <Badge className="bg-purple-500/10 text-purple-500">Vendor</Badge>;
      case "admin": return <Badge className="bg-blue-500/10 text-blue-500">Admin</Badge>;
      default: return <Badge className="bg-gray-500/10 text-gray-500">Customer</Badge>;
    }
  };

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
        <h1 className="text-2xl font-display font-semibold tracking-tight">Manage Users</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View all registered users. You can block users if they violate platform rules.
        </p>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User Info</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user._id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground flex items-center gap-2">
                        <User className="size-3 text-muted-foreground" /> {user.name}
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                        <Mail className="size-3 text-muted-foreground" /> {user.email}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>{getRoleBadge(user.role)}</TableCell>
                  <TableCell>
                    {user.isBlocked ? (
                      <Badge variant="destructive" className="bg-red-500/10 text-red-500">Blocked</Badge>
                    ) : (
                      <Badge variant="outline" className="border-green-500 text-green-500">Active</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent focus-visible:outline-none">
                        <span className="sr-only">Open menu</span>
                        {actionLoading === user._id ? <Loader2 className="size-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {/* ⚠️ এখানে DropdownMenuGroup দিয়ে মোড়ানো হয়েছে */}
                        <DropdownMenuGroup>
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          
                          {user.role !== "admin" ? (
                            <DropdownMenuItem 
                              onClick={() => toggleBlockStatus(user._id, user.isBlocked)}
                              className={user.isBlocked ? "text-green-600" : "text-destructive"}
                            >
                              {user.isBlocked ? (
                                <><ShieldCheck className="mr-2 size-4" /> Unblock User</>
                              ) : (
                                <><ShieldAlert className="mr-2 size-4" /> Block User</>
                              )}
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem disabled>Cannot block Admin</DropdownMenuItem>
                          )}
                        </DropdownMenuGroup>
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