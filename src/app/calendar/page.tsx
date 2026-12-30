import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/app-shell";
import { CalendarClient } from "@/components/calendar/calendar-client";

export const instant = false;

export default async function CalendarPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const entries = await prisma.diaryEntry.findMany({
    where: { userId: user.id, isDraft: false },
    orderBy: { entryDate: "desc" },
    select: {
      id: true,
      entryDate: true,
      mood: true,
      dailyRating: true,
      shortSummary: true,
    },
    take: 365,
  });

  const serialized = entries.map((e) => ({
    ...e,
    entryDate: e.entryDate.toISOString(),
  }));

  return (
    <AppShell user={user}>
      <CalendarClient entries={serialized} />
    </AppShell>
  );
}
