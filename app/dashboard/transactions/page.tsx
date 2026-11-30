"use client";

import React, { useEffect, useState } from "react";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  Loader2,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authFetch } from "@/lib/api-client";
import { useRequireAuth } from "@/lib/use-require-auth";
import { toast } from "sonner";

interface TransactionItem {
  id: string;
  vendorName: string;
  plan: string;
  amount: number;
  currency?: string;
  status: string;
  date: string;
}

function formatCurrency(amount: number, currency = "USD") {
  const code = /^[A-Z]{3}$/.test(currency) ? currency : "USD";

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

export default function TransactionsPage() {
  const { user } = useRequireAuth();
  const isAdmin = user?.role === "admin";
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [totalRevenue, setTotalRevenue] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!user) return;

    let isMounted = true;

    async function loadTransactions() {
      try {
        setIsLoading(true);

        let res = await authFetch("/api/transactions");
        if (res.status === 403) {
          res = await authFetch("/api/transactions/me");
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.error || data?.message || "Failed to load transactions");
        }

        const rawList = Array.isArray(data)
          ? data
          : data.transactions || data.data || [];

        const normalized: TransactionItem[] = rawList.map(
          (item: Record<string, unknown>, idx: number) => {
            const rawDate = item.createdAt || item.date || "";
            const formattedDate = rawDate
              ? new Date(String(rawDate)).toISOString().split("T")[0]
              : "N/A";

            return {
              id: String(
                item._id || item.id || item.stripeSessionId || `TXN-${idx + 1}`
              ),
              vendorName: String(
                item.vendorName || item.vendorEmail || item.vendorId || "Vendor"
              ),
              plan: String(item.plan || "premium"),
              amount: Number(item.amount ?? 0),
              currency: String(item.currency || "USD").toUpperCase(),
              status: String(item.status || "pending").toLowerCase(),
              date: formattedDate,
            };
          }
        ); 

        const reportedRevenue =
          typeof data?.revenue === "number"
            ? data.revenue
            : typeof data?.totalRevenue === "number"
              ? data.totalRevenue
              : null;

        const computedRevenue =
          reportedRevenue !== null
            ? reportedRevenue
            : normalized
                .filter((t) => t.status === "completed")
                .reduce((sum, t) => sum + t.amount, 0);

        if (isMounted) {
          setTransactions(normalized);
          setTotalRevenue(computedRevenue);
        }
      } catch (err) {
        console.error("Transactions load error:", err);
        if (isMounted) {
          toast.error(
            err instanceof Error ? err.message : "Could not load transactions."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadTransactions();

    return () => {
      isMounted = false;
    };
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-semibold tracking-tight">
          {isAdmin ? "Platform Transactions" : "Billing History"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isAdmin
            ? "View all premium subscription payments."
            : "Your premium subscription payments and their status."}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {isAdmin ? "Total Revenue" : "Total Spent"}
            </CardTitle>
            <CreditCard className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalRevenue)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Transactions
            </CardTitle>
            <CheckCircle2 className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transactions.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction ID</TableHead>
              <TableHead>{isAdmin ? "Vendor" : "Account"}</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    <span>Loading transactions...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : transactions.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-muted-foreground"
                >
                  No transactions found.
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((txn) => (
                <TableRow key={txn.id}>
                  <TableCell className="font-medium">{txn.id}</TableCell>
                  <TableCell>{txn.vendorName}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="bg-primary/10 text-primary border-primary/20 capitalize"
                    >
                      {txn.plan}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {formatCurrency(txn.amount, txn.currency)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {txn.date}
                  </TableCell>
                  <TableCell>
                    {txn.status === "completed" ? (
                      <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                        <CheckCircle2 className="mr-1 size-3" />
                        Completed
                      </Badge>
                    ) : (
                      <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
                        <Clock className="mr-1 size-3" />
                        Pending
                      </Badge>
                    )}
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