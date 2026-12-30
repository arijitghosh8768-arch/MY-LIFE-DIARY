import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const habit = await prisma.habit.findFirst({
    where: { id, userId: user.id },
  });
  if (!habit) return NextResponse.json({ error: "Habit not found" }, { status: 404 });

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayDate = new Date(`${todayStr}T00:00:00.000Z`);

  const existing = await prisma.habitCompletion.findUnique({
    where: { habitId_completedDate: { habitId: id, completedDate: todayDate } },
  });

  if (existing) {
    await prisma.habitCompletion.delete({ where: { id: existing.id } });
    const nextStreak = Math.max(0, habit.currentStreak - 1);
    await prisma.habit.update({
      where: { id },
      data: { currentStreak: nextStreak },
    });
    return NextResponse.json({ completedToday: false });
  } else {
    await prisma.habitCompletion.create({
      data: { userId: user.id, habitId: id, completedDate: todayDate },
    });
    const nextStreak = habit.currentStreak + 1;
    await prisma.habit.update({
      where: { id },
      data: {
        currentStreak: nextStreak,
        longestStreak: Math.max(habit.longestStreak, nextStreak),
      },
    });
    return NextResponse.json({ completedToday: true });
  }
}
