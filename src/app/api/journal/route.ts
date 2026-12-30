import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const createEntrySchema = z.object({
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
  mood: z.string().trim().min(1, "Mood is required").max(40),
  dailyRating: z.number().int().min(1).max(10),
  shortSummary: z.string().trim().min(1, "Short summary is required").max(300),
  whatHappened: z.string().optional().nullable(),
  importantActivities: z.string().optional().nullable(),
  memorableEvents: z.string().optional().nullable(),
  personalThoughts: z.string().optional().nullable(),
  challengesFaced: z.string().optional().nullable(),
  decisionsMade: z.string().optional().nullable(),
  biggestLesson: z.string().optional().nullable(),
  tomorrowPriorities: z.string().optional().nullable(),
  gratitude: z.string().optional().nullable(),
  isPrivate: z.boolean().optional().default(true),
  isDraft: z.boolean().optional().default(false),
});

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const mood = searchParams.get("mood")?.trim() || "";
  const date = searchParams.get("date")?.trim() || "";
  const includeDrafts = searchParams.get("includeDrafts") === "true";

  const where: Record<string, unknown> = {
    userId: user.id,
  };

  if (!includeDrafts) {
    where.isDraft = false;
  }

  if (mood) {
    where.mood = mood;
  }

  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    where.entryDate = new Date(`${date}T00:00:00.000Z`);
  }

  if (q) {
    where.OR = [
      { shortSummary: { contains: q, mode: "insensitive" } },
      { whatHappened: { contains: q, mode: "insensitive" } },
      { personalThoughts: { contains: q, mode: "insensitive" } },
      { biggestLesson: { contains: q, mode: "insensitive" } },
      { gratitude: { contains: q, mode: "insensitive" } },
    ];
  }

  const entries = await prisma.diaryEntry.findMany({
    where,
    orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }],
    take: 100,
  });

  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createEntrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const entryDate = new Date(`${data.entryDate}T00:00:00.000Z`);
    const dayOfWeek = entryDate.toLocaleDateString("en-US", {
      weekday: "long",
      timeZone: "UTC",
    });

    // Prevent accidental duplicate entries for the same date unless enabled in settings
    const allowMultiple = user.settings?.allowMultipleEntries ?? false;
    if (!allowMultiple && !data.isDraft) {
      const existing = await prisma.diaryEntry.findFirst({
        where: {
          userId: user.id,
          entryDate,
          isDraft: false,
        },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json(
          {
            error:
              "An entry for this date already exists. Edit the existing entry or enable multiple entries in Settings.",
          },
          { status: 409 }
        );
      }
    }

    const lastEntry = await prisma.diaryEntry.findFirst({
      where: { userId: user.id },
      orderBy: { entryNumber: "desc" },
      select: { entryNumber: true },
    });
    const nextEntryNumber = (lastEntry?.entryNumber ?? 0) + 1;

    const entry = await prisma.diaryEntry.create({
      data: {
        userId: user.id,
        entryNumber: nextEntryNumber,
        entryDate,
        dayOfWeek,
        mood: data.mood,
        dailyRating: data.dailyRating,
        shortSummary: data.shortSummary,
        whatHappened: data.whatHappened ?? null,
        importantActivities: data.importantActivities ?? null,
        memorableEvents: data.memorableEvents ?? null,
        personalThoughts: data.personalThoughts ?? null,
        challengesFaced: data.challengesFaced ?? null,
        decisionsMade: data.decisionsMade ?? null,
        biggestLesson: data.biggestLesson ?? null,
        tomorrowPriorities: data.tomorrowPriorities ?? null,
        gratitude: data.gratitude ?? null,
        isPrivate: data.isPrivate,
        isDraft: data.isDraft,
      },
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("Create diary entry error:", error);
    return NextResponse.json({ error: "Failed to save diary entry" }, { status: 500 });
  }
}
