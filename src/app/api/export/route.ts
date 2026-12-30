import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") || "json";

  const [
    diaryEntries,
    personalReflections,
    financialTransactions,
    tradingRecords,
    learningLogs,
    projects,
    goals,
    habits,
    memories,
    achievements,
  ] = await Promise.all([
    prisma.diaryEntry.findMany({ where: { userId: user.id } }),
    prisma.personalReflection.findMany({ where: { userId: user.id } }),
    prisma.financialTransaction.findMany({ where: { userId: user.id } }),
    prisma.tradingRecord.findMany({ where: { userId: user.id } }),
    prisma.learningLog.findMany({ where: { userId: user.id } }),
    prisma.project.findMany({ where: { userId: user.id } }),
    prisma.goal.findMany({ where: { userId: user.id } }),
    prisma.habit.findMany({ where: { userId: user.id } }),
    prisma.memory.findMany({ where: { userId: user.id } }),
    prisma.achievement.findMany({ where: { userId: user.id } }),
  ]);

  if (format === "csv") {
    const rows = [
      ["Type", "Date", "Title/Summary", "Category/Mood", "Value"],
      ...diaryEntries.map((e) => [
        "Diary",
        e.entryDate.toISOString().slice(0, 10),
        `"${e.shortSummary.replace(/"/g, '""')}"`,
        e.mood,
        String(e.dailyRating),
      ]),
      ...financialTransactions.map((t) => [
        "Finance",
        t.transactionDate.toISOString().slice(0, 10),
        `"${t.description.replace(/"/g, '""')}"`,
        t.type,
        String(t.amountInr),
      ]),
      ...tradingRecords.map((tr) => [
        "Trade",
        tr.tradeDate.toISOString().slice(0, 10),
        tr.symbol,
        tr.segment,
        String(tr.netPnl),
      ]),
    ];

    const csv = rows.map((r) => r.join(",")).join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="my-life-diary-export.csv"`,
      },
    });
  }

  const backup = {
    exportedAt: new Date().toISOString(),
    user: { id: user.id, name: user.name, email: user.email },
    diaryEntries,
    personalReflections,
    financialTransactions,
    tradingRecords,
    learningLogs,
    projects,
    goals,
    habits,
    memories,
    achievements,
  };

  return new NextResponse(JSON.stringify(backup, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="my-life-diary-backup.json"`,
    },
  });
}
