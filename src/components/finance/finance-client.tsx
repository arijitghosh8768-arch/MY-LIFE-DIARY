"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils";

interface Transaction {
  id: string;
  transactionDate: string;
  type: string;
  amountInr: number;
  category: string;
  description: string;
  paymentMethod: string | null;
  notes: string | null;
}

const TX_TYPES = ["income", "expense", "savings", "investment", "deposit", "withdrawal"];

export function FinanceClient() {
  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showForm, setShowForm] = React.useState(false);
  const [typeFilter, setTypeFilter] = React.useState("");

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = React.useState({
    transactionDate: today,
    type: "expense",
    amountInr: "",
    category: "Food & Dining",
    description: "",
    paymentMethod: "UPI",
    notes: "",
  });

  const fetchTransactions = React.useCallback(async () => {
    setLoading(true);
    try {
      const qs = typeFilter ? `?type=${typeFilter}` : "";
      const res = await fetch(`/api/finance${qs}`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
      }
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  React.useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        amountInr: parseFloat(form.amountInr),
      }),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({ ...form, amountInr: "", description: "", notes: "" });
      fetchTransactions();
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/finance/${id}`, { method: "DELETE" });
    if (res.ok) fetchTransactions();
  }

  const summary = React.useMemo(() => {
    let income = 0;
    let expense = 0;
    let monthlyIncome = 0;
    let monthlyExpense = 0;
    const nowMonth = new Date().toISOString().slice(0, 7);

    const categoryMap = new Map<string, number>();

    for (const t of transactions) {
      if (t.type === "income") {
        income += t.amountInr;
        if (t.transactionDate.startsWith(nowMonth)) monthlyIncome += t.amountInr;
      } else if (t.type === "expense") {
        expense += t.amountInr;
        if (t.transactionDate.startsWith(nowMonth)) monthlyExpense += t.amountInr;
        categoryMap.set(t.category, (categoryMap.get(t.category) ?? 0) + t.amountInr);
      }
    }

    const categoryData = Array.from(categoryMap.entries()).map(([category, amount]) => ({
      category,
      amount,
    }));

    return {
      income,
      expense,
      netBalance: income - expense,
      monthlyIncome,
      monthlyExpense,
      categoryData,
    };
  }, [transactions]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Financial Journal (INR)</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Track ordinary income, expenses, savings, and investments separately from trading.
          </p>
        </div>
        <Button onClick={() => setShowForm((s) => !s)}>
          <Plus className="h-4 w-4" />
          {showForm ? "Close" : "Add Transaction"}
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Income</CardDescription>
          </CardHeader>
          <CardContent className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
            {formatINR(summary.income)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Expenses</CardDescription>
          </CardHeader>
          <CardContent className="text-lg font-semibold text-red-600 dark:text-red-400">
            {formatINR(summary.expense)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Net Balance</CardDescription>
          </CardHeader>
          <CardContent className="text-lg font-semibold">
            {formatINR(summary.netBalance)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>This Month Income</CardDescription>
          </CardHeader>
          <CardContent className="text-lg font-semibold">
            {formatINR(summary.monthlyIncome)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>This Month Expenses</CardDescription>
          </CardHeader>
          <CardContent className="text-lg font-semibold">
            {formatINR(summary.monthlyExpense)}
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Financial Transaction</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  type="date"
                  value={form.transactionDate}
                  onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
                  required
                />
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {TX_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Amount (INR)"
                  value={form.amountInr}
                  onChange={(e) => setForm({ ...form, amountInr: e.target.value })}
                  required
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  placeholder="Category (e.g., Salary, Rent, Food)"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                />
                <Input
                  placeholder="Description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
                <Input
                  placeholder="Payment Method (UPI, Card, Cash)"
                  value={form.paymentMethod}
                  onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                />
              </div>
              <Input
                placeholder="Notes (optional)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Transaction</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Category Spending Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Category-wise Spending</CardTitle>
          <CardDescription>Breakdown of recorded expenses in INR</CardDescription>
        </CardHeader>
        <CardContent>
          {summary.categoryData.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              No expense records yet.
            </p>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.categoryData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="category" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#18181b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Transactions</CardTitle>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-8 rounded-lg border border-zinc-200 bg-transparent px-2 text-xs dark:border-zinc-800 dark:bg-zinc-900"
          >
            <option value="">All Types</option>
            {TX_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-24 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          ) : transactions.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-500">
              No financial transactions recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200 text-xs text-zinc-500 dark:border-zinc-800">
                  <tr>
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Type</th>
                    <th className="py-2 pr-4">Category</th>
                    <th className="py-2 pr-4">Description</th>
                    <th className="py-2 pr-4 text-right">Amount</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td className="py-2.5 pr-4 text-xs text-zinc-500">
                        {t.transactionDate.slice(0, 10)}
                      </td>
                      <td className="py-2.5 pr-4">
                        <Badge variant={t.type === "income" ? "success" : "secondary"}>
                          {t.type}
                        </Badge>
                      </td>
                      <td className="py-2.5 pr-4 text-xs">{t.category}</td>
                      <td className="py-2.5 pr-4 font-medium">{t.description}</td>
                      <td className="py-2.5 pr-4 text-right font-semibold">
                        {formatINR(t.amountInr)}
                      </td>
                      <td className="py-2.5 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(t.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
