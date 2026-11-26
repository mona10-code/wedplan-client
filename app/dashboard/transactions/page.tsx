"use client";

import { 
  CreditCard, 
  Search, 
  CheckCircle2, 
  Clock 
} from "lucide-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// ডেমো ডাটা
const transactions = [
  {
    id: "TXN-1001",
    vendorName: "Rose & Vine Events",
    plan: "Premium",
    amount: 49.99,
    status: "completed",
    date: "2026-11-20",
  },
  {
    id: "TXN-1002",
    vendorName: "Blossom Decor",
    plan: "Premium",
    amount: 49.99,
    status: "pending",
    date: "2026-11-21",
  },
];

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-semibold tracking-tight">Platform Transactions</h1>
        <p className="text-sm text-muted-foreground mt-1">View all premium subscription payments.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <CreditCard className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$99.98</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Transactions</CardTitle>
            <CheckCircle2 className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((txn) => (
              <TableRow key={txn.id}>
                <TableCell className="font-medium">{txn.id}</TableCell>
                <TableCell>{txn.vendorName}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                    {txn.plan}
                  </Badge>
                </TableCell>
                <TableCell>${txn.amount}</TableCell>
                <TableCell className="text-muted-foreground">{txn.date}</TableCell>
                <TableCell>
                  {txn.status === "completed" ? (
                    <Badge className="bg-green-500/10 text-green-500"><CheckCircle2 className="mr-1 size-3"/> Completed</Badge>
                  ) : (
                    <Badge className="bg-yellow-500/10 text-yellow-500"><Clock className="mr-1 size-3"/> Pending</Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}