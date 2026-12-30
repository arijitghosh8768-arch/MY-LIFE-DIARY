import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const updateEntrySchema = z.object({
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  mood: z.string().trim().min(1).max(40).optional(),
  dailyRating: z.number().int().min(1).max(10).optional(),
  shortSummary: z.string().trim().min(1).max(300).optional(),
  whatHappened: z.string().optional().nullable(),
  importantActivities: z.string().optional().nullable(),
  memorableEvents: z.string().optional().nullable(),
  personalThoughts: z.string().optional().nullable(),
  challengesFaced: z.string().optional().nullable(),
  decisionsMade: z.string().optional().nullable(),
  biggestLesson: z.string().optional().nullable(),
  tomorrowPriorities: z.string().optional().nullable(),
  gratitude: z.string().optional().nullable(),
  isPrivate: z.boolean().optional(),
  isDraft: z.boolean().optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const entry = await prisma.diaryEntry.findFirst({
    where: { id, userId: user.id },
  });

  if (!entry) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }

  return NextResponse.json({ entry });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.diaryEntry.findFirst({
    where: { id, userId: user.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = updateEntrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    let entryDate = existing.entryDate;
    let dayOfWeek = existing.dayOfWeek;

    if (data.entryDate) {
      entryDate = new Date(`${data.entryDate}T00:00:00.000Z`);
      dayOfWeek = entryDate.toLocaleDateString("en-US", {
        weekday: "long",
        timeZone: "UTC",
      });
    }

    const updated = await prisma.diaryEntry.update({
      where: { id },
      data: {
        ...data,
        entryDate,
        dayOfWeek,
      },
    });

    return NextResponse.json({ entry: updated });
  } catch (error) {
    console.error("Update diary entry error:", error);
    return NextResponse.json({ error: "Failed to update entry" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.diaryEntry.findFirst({
    where: { id, userId: user.id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }

  await prisma.diaryEntry.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
