import { redirect } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  Flame,
  Target,
  Wallet,
  TrendingUp,
  CandlestickChart,
  Award,
  Plus,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/utils";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [
    totalEntries,
    recentEntries,
    todayEntry,
    monthlyCompletedGoals,
    upcomingGoals,
    incomeAgg,
    expenseAgg,
    tradingAgg,
    latestAchievements,
  ] = await Promise.all([
    prisma.diaryEntry.count({ where: { userId: user.id, isDraft: false } }),
    prisma.diaryEntry.findMany({
      where: { userId: user.id, isDraft: false },
      orderBy: { entryDate: "desc" },
      take: 5,
      select: {
        id: true,
        entryNumber: true,
        entryDate: true,
        mood: true,
        dailyRating: true,
        shortSummary: true,
      },
    }),
    prisma.diaryEntry.findFirst({
      where: { userId: user.id, entryDate: startOfToday, isDraft: false },
      select: { id: true, shortSummary: true, mood: true, dailyRating: true },
    }),
    prisma.goal.count({
      where: {
        userId: user.id,
        status: "COMPLETED",
        updatedAt: { gte: startOfMonth },
      },
    }),
    prisma.goal.findMany({
      where: { userId: user.id, status: { in: ["NOT_STARTED", "IN_PROGRESS"] } },
      orderBy: { targetDate: "asc" },
      take: 4,
      select: { id: true, title: true, category: true, progress: true, targetDate: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { userId: user.id, type: "income" },
      _sum: { amountInr: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { userId: user.id, type: "expense" },
      _sum: { amountInr: true },
    }),
    prisma.tradingRecord.aggregate({
      where: { userId: user.id },
      _sum: { netPnl: true },
    }),
    prisma.achievement.findMany({
      where: { userId: user.id },
      orderBy: { achievedAt: "desc" },
      take: 4,
      select: { id: true, title: true, category: true, achievedAt: true },
    }),
  ]);

  const totalIncome = Number(incomeAgg._sum.amountInr ?? 0);
  const totalExpenses = Number(expenseAgg._sum.amountInr ?? 0);
  const netSavings = totalIncome - totalExpenses;
  const tradingPnl = Number(tradingAgg._sum.netPnl ?? 0);

  // Calculate current writing streak from recent entry dates
  const entryDates = await prisma.diaryEntry.findMany({
    where: { userId: user.id, isDraft: false },
    orderBy: { entryDate: "desc" },
    distinct: ["entryDate"],
    select: { entryDate: true },
    take: 60,
  });

  let writingStreak = 0;
  if (entryDates.length > 0) {
    const dateSet = new Set(entryDates.map((e) => e.entryDate.toISOString().slice(0, 10)));
    const cursor = new Date(startOfToday);
    if (!dateSet.has(cursor.toISOString().slice(0, 10))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (dateSet.has(cursor.toISOString().slice(0, 10))) {
      writingStreak++;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  const stats = [
    { label: "Total Diary Entries", value: String(totalEntries), icon: BookOpen },
    { label: "Writing Streak", value: `${writingStreak} days`, icon: Flame },
    { label: "Monthly Goals Done", value: String(monthlyCompletedGoals), icon: Target },
    { label: "Total Income", value: formatINR(totalIncome), icon: Wallet },
    { label: "Total Expenses", value: formatINR(totalExpenses), icon: TrendingUp },
    { label: "Net Savings", value: formatINR(netSavings), icon: Wallet },
    {
      label: "Trading Net P&L",
      value: formatINR(tradingPnl),
      icon: CandlestickChart,
      highlight: tradingPnl >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
    },
  ];

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        {/* Top Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription className="text-xs font-medium">{stat.label}</CardDescription>
                  <Icon className="h-4 w-4 text-zinc-400" />
                </CardHeader>
                <CardContent>
                  <div className={`text-lg font-semibold tracking-tight ${stat.highlight ?? ""}`}>
                    {stat.value}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Widgets Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Today's Diary Summary */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Today&apos;s Diary Summary</CardTitle>
                <CardDescription>Your reflection for today</CardDescription>
              </div>
              <Link href="/journal?new=1">
                <Button size="sm" variant="outline">
                  <Plus className="h-4 w-4" />
                  {todayEntry ? "Edit Today" : "Write Today"}
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {todayEntry ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{todayEntry.mood}</Badge>
                    <span className="text-xs text-zinc-500">
                      Rating: {todayEntry.dailyRating}/10
                    </span>
                  </div>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    {todayEntry.shortSummary}
                  </p>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-zinc-200 p-6 text-center dark:border-zinc-800">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    You haven&apos;t recorded today&apos;s diary entry yet.
                  </p>
                  <Link href="/journal?new=1" className="mt-3 inline-block">
                    <Button size="sm">Start Writing</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Goals */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Upcoming Goals</CardTitle>
                <CardDescription>Active targets</CardDescription>
              </div>
              <Link href="/goals" className="text-xs font-medium text-zinc-500 hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {upcomingGoals.length > 0 ? (
                <div className="space-y-3">
                  {upcomingGoals.map((goal) => (
                    <div key={goal.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium truncate">{goal.title}</span>
                        <span className="text-zinc-500">{goal.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100"
                          style={{ width: `${goal.progress}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  No active goals yet. Add your first goal in Goals &amp; Habits.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row: Recent Entries & Latest Achievements */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Journal Entries</CardTitle>
                <CardDescription>Latest recorded days</CardDescription>
              </div>
              <Link href="/journal" className="text-xs font-medium text-zinc-500 hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {recentEntries.length > 0 ? (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {recentEntries.map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between py-2.5">
                      <div className="min-w-0 pr-4">
                        <p className="truncate text-sm font-medium">{entry.shortSummary}</p>
                        <p className="text-xs text-zinc-500">
                          #{entry.entryNumber} · {entry.entryDate.toISOString().slice(0, 10)}
                        </p>
                      </div>
                      <Badge variant="secondary">{entry.mood}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  No journal entries yet. Your recent entries will appear here.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Latest Achievements</CardTitle>
                <CardDescription>Milestones you&apos;ve unlocked</CardDescription>
              </div>
              <Link href="/memories" className="text-xs font-medium text-zinc-500 hover:underline">
                Gallery
              </Link>
            </CardHeader>
            <CardContent>
              {latestAchievements.length > 0 ? (
                <div className="space-y-3">
                  {latestAchievements.map((ach) => (
                    <div key={ach.id} className="flex items-center gap-3">
                      <Award className="h-4 w-4 shrink-0 text-amber-500" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{ach.title}</p>
                        <p className="text-xs text-zinc-500">
                          {ach.category} · {ach.achievedAt.toISOString().slice(0, 10)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  No achievements recorded yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
