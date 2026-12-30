import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/utils";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const instant = false;

export default async function ReportsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    weeklyEntries,
    monthlyEntries,
    weeklyIncome,
    weeklyExpense,
    monthlyIncome,
    monthlyExpense,
    weeklyTrades,
    monthlyTrades,
    weeklyLearning,
    monthlyGoalsDone,
  ] = await Promise.all([
    prisma.diaryEntry.count({ where: { userId: user.id, isDraft: false, entryDate: { gte: weekAgo } } }),
    prisma.diaryEntry.count({ where: { userId: user.id, isDraft: false, entryDate: { gte: monthStart } } }),
    prisma.financialTransaction.aggregate({
      where: { userId: user.id, type: "income", transactionDate: { gte: weekAgo } },
      _sum: { amountInr: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { userId: user.id, type: "expense", transactionDate: { gte: weekAgo } },
      _sum: { amountInr: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { userId: user.id, type: "income", transactionDate: { gte: monthStart } },
      _sum: { amountInr: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { userId: user.id, type: "expense", transactionDate: { gte: monthStart } },
      _sum: { amountInr: true },
    }),
    prisma.tradingRecord.aggregate({
      where: { userId: user.id, tradeDate: { gte: weekAgo } },
      _sum: { netPnl: true },
      _count: true,
    }),
    prisma.tradingRecord.aggregate({
      where: { userId: user.id, tradeDate: { gte: monthStart } },
      _sum: { netPnl: true },
      _count: true,
    }),
    prisma.learningLog.aggregate({
      where: { userId: user.id, logDate: { gte: weekAgo } },
      _sum: { durationMinutes: true },
    }),
    prisma.goal.count({
      where: { userId: user.id, status: "COMPLETED", updatedAt: { gte: monthStart } },
    }),
  ]);

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Weekly &amp; Monthly Reports</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Generated live from your stored database records.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Review (Last 7 Days)</CardTitle>
              <CardDescription>Summary of your past week</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500">Diary Entries</span>
                <span className="font-medium">{weeklyEntries}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Income</span>
                <span className="font-medium text-emerald-600">{formatINR(Number(weeklyIncome._sum.amountInr ?? 0))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Expenses</span>
                <span className="font-medium text-red-600">{formatINR(Number(weeklyExpense._sum.amountInr ?? 0))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Trading Net P&amp;L ({weeklyTrades._count} trades)</span>
                <span className="font-medium">{formatINR(Number(weeklyTrades._sum.netPnl ?? 0))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Study Time</span>
                <span className="font-medium">{((weeklyLearning._sum.durationMinutes ?? 0) / 60).toFixed(1)} hrs</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Review (Current Month)</CardTitle>
              <CardDescription>Month-to-date performance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500">Diary Entries</span>
                <span className="font-medium">{monthlyEntries}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Monthly Income</span>
                <span className="font-medium text-emerald-600">{formatINR(Number(monthlyIncome._sum.amountInr ?? 0))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Monthly Expenses</span>
                <span className="font-medium text-red-600">{formatINR(Number(monthlyExpense._sum.amountInr ?? 0))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Trading Net P&amp;L ({monthlyTrades._count} trades)</span>
                <span className="font-medium">{formatINR(Number(monthlyTrades._sum.netPnl ?? 0))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Goals Completed</span>
                <span className="font-medium">{monthlyGoalsDone}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
