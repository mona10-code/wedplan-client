"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  Mail,
  MoreHorizontal,
  ShieldAlert,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authFetch } from "@/lib/api-client";
import { useRequireAuth } from "@/lib/use-require-auth";

type ManagedUser = {
  _id: string;
  name: string;
  email: string;
  role: string;
  isBlocked: boolean;
  createdAt?: string | null;
};

function RoleBadge({ role }: { role: string }) {
  switch (role) {
    case "vendor":
      return <Badge className="bg-purple-500/10 text-purple-600">Vendor</Badge>;
    case "admin":
      return <Badge className="bg-blue-500/10 text-blue-600">Admin</Badge>;
    default:
      return <Badge className="bg-gray-500/10 text-gray-600">Customer</Badge>;
  }
}

export default function ManageUsersPage() {
  const { user: currentUser } = useRequireAuth();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;

    let cancelled = false;

    const fetchUsers = async () => {
      try {
        const response = await authFetch("/api/admin/users");

        if (!response.ok) {
          toast.error("Could not load users.");
          return;
        }

        const data = await response.json();

        if (!cancelled) {
          setUsers(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) {
          toast.error("Network error while loading users.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchUsers();

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const toggleBlockStatus = async (id: string, currentStatus: boolean) => {
    setActionLoading(id);

    try {
      const response = await authFetch(`/api/admin/users/${id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: !currentStatus }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        toast.error(data.error || "Could not update the user.");
        return;
      }

      setUsers((current) =>
        current.map((user) =>
          user._id === id ? { ...user, isBlocked: !currentStatus } : user
        )
      );
      toast.success(`User ${!currentStatus ? "blocked" : "unblocked"}.`);
    } catch {
      toast.error("Network error.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Manage Users
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View all registered accounts. Blocking a user signs them out and stops
          them from using the platform.
        </p>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell colSpan={5}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {
                const isSelf = currentUser?.id === user._id;

                return (
                  <TableRow key={user._id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="flex items-center gap-2 font-medium text-foreground">
                          <User className="size-3 text-muted-foreground" aria-hidden="true" />
                          {user.name}
                          {isSelf ? (
                            <span className="text-xs text-muted-foreground">(you)</span>
                          ) : null}
                        </span>
                        <span className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                          <Mail className="size-3 text-muted-foreground" aria-hidden="true" />
                          {user.email}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <RoleBadge role={user.role} />
                    </TableCell>
                    <TableCell>
                      {user.isBlocked ? (
                        <Badge
                          variant="destructive"
                          className="bg-red-500/10 text-red-600"
                        >
                          Blocked
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="border-green-500 text-green-600"
                        >
                          Active
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "N/A"}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          className="inline-flex size-8 items-center justify-center rounded-md hover:bg-accent focus-visible:outline-none"
                          aria-label={`Actions for ${user.name}`}
                        >
                          {actionLoading === user._id ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <MoreHorizontal className="size-4" aria-hidden="true" />
                          )}
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          {user.role !== "admin" && !isSelf ? (
                            <DropdownMenuItem
                              onClick={() =>
                                toggleBlockStatus(user._id, user.isBlocked)
                              }
                              className={
                                user.isBlocked ? "text-green-600" : "text-destructive"
                              }
                            >
                              {user.isBlocked ? (
                                <>
                                  <ShieldCheck className="mr-2 size-4" aria-hidden="true" />
                                  Unblock user
                                </>
                              ) : (
                                <>
                                  <ShieldAlert className="mr-2 size-4" aria-hidden="true" />
                                  Block user
                                </>
                              )}
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem disabled>
                              Cannot block this account
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
