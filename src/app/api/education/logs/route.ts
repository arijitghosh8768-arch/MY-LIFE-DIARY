import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const logSchema = z.object({
  logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  subject: z.string().trim().min(1).max(120),
  topic: z.string().trim().min(1).max(200),
  skillsLearned: z.string().optional().nullable(),
  durationMinutes: z.number().int().positive(),
  entryType: z.enum(["study", "course", "certification", "internship", "milestone"]),
  notes: z.string().optional().nullable(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const logs = await prisma.learningLog.findMany({
    where: { userId: user.id },
    orderBy: [{ logDate: "desc" }, { createdAt: "desc" }],
    take: 100,
  });

  return NextResponse.json({ logs });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = logSchema.safeParse({
      ...body,
      durationMinutes: Number(body.durationMinutes),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const log = await prisma.learningLog.create({
      data: {
        userId: user.id,
        logDate: new Date(`${d.logDate}T00:00:00.000Z`),
        subject: d.subject,
        topic: d.topic,
        skillsLearned: d.skillsLearned ?? null,
        durationMinutes: d.durationMinutes,
        entryType: d.entryType,
        notes: d.notes ?? null,
      },
    });

    return NextResponse.json({ log }, { status: 201 });
  } catch (error) {
    console.error("Create learning log error:", error);
    return NextResponse.json({ error: "Failed to save learning log" }, { status: 500 });
  }
}
