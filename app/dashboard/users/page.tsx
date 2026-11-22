"use client";

import { useState } from "react";
import { 
  MoreHorizontal, 
  ShieldAlert, 
  ShieldCheck, 
  User, 
  Mail 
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

// ডেমো ইউজার ডাটা
const initialUsers = [
  {
    id: "U-1001",
    name: "Amelia Hart",
    email: "amelia@example.com",
    role: "customer",
    isBlocked: false,
    joined: "2026-01-15",
  },
  {
    id: "U-1002",
    name: "Noah Bennett",
    email: "noah@example.com",
    role: "vendor",
    isBlocked: false,
    joined: "2026-02-10",
  },
  {
    id: "U-1003",
    name: "Liam Johnson",
    email: "liam@example.com",
    role: "customer",
    isBlocked: true,
    joined: "2026-03-05",
  },
  {
    id: "U-1004",
    name: "Sophia Davis",
    email: "sophia@example.com",
    role: "vendor",
    isBlocked: false,
    joined: "2026-04-20",
  },
];

export default function ManageUsersPage() {
  const [users, setUsers] = useState(initialUsers);

  // ব্লক/আনব্লক করার ফাংশন
  const toggleBlockStatus = (id: string, currentStatus: boolean) => {
    setUsers(users.map((u) => 
      u.id === id ? { ...u, isBlocked: !currentStatus } : u
    ));
    
    if (!currentStatus) {
      toast.error("User has been blocked.");
    } else {
      toast.success("User has been unblocked.");
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "vendor":
        return <Badge className="bg-purple-500/10 text-purple-500 hover:bg-purple-500/20">Vendor</Badge>;
      case "admin":
        return <Badge className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20">Admin</Badge>;
      default:
        return <Badge className="bg-gray-500/10 text-gray-500 hover:bg-gray-500/20">Customer</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-semibold tracking-tight">Manage Users</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View all registered users, vendors, and admins. You can block users if they violate platform rules.
        </p>
      </div>

      {/* Users Table */}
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
            {users.map((user) => (
              <TableRow key={user.id}>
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
                  {new Date(user.joined).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      
                      {user.role !== "admin" && (
                        <DropdownMenuItem 
                          onClick={() => toggleBlockStatus(user.id, user.isBlocked)}
                          className={user.isBlocked ? "text-green-600 focus:text-green-600" : "text-destructive focus:text-destructive"}
                        >
                          {user.isBlocked ? (
                            <><ShieldCheck className="mr-2 size-4" /> Unblock User</>
                          ) : (
                            <><ShieldAlert className="mr-2 size-4" /> Block User</>
                          )}
                        </DropdownMenuItem>
                      )}
                      
                      {user.role === "admin" && (
                        <DropdownMenuItem disabled>
                          Cannot block Admin
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}