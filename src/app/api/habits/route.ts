import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const habitSchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().optional().nullable(),
  frequency: z.enum(["DAILY", "WEEKLY"]).default("DAILY"),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayDate = new Date(`${todayStr}T00:00:00.000Z`);

  const habits = await prisma.habit.findMany({
    where: { userId: user.id, isActive: true },
    include: {
      completions: {
        where: { completedDate: todayDate },
        select: { id: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    habits: habits.map((h) => ({
      ...h,
      completedToday: h.completions.length > 0,
    })),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = habitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const habit = await prisma.habit.create({
      data: {
        userId: user.id,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        frequency: parsed.data.frequency,
      },
    });

    return NextResponse.json({ habit }, { status: 201 });
  } catch (error) {
    console.error("Create habit error:", error);
    return NextResponse.json({ error: "Failed to save habit" }, { status: 500 });
  }
}
