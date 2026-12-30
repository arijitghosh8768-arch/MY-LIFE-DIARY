import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const goalSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().optional().nullable(),
  category: z.enum(["personal", "financial", "education", "career", "health", "trading", "other"]),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  progress: z.number().int().min(0).max(100).default(0),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "ON_HOLD"]).default("IN_PROGRESS"),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const goals = await prisma.goal.findMany({
    where: { userId: user.id },
    orderBy: [{ targetDate: "asc" }],
    take: 100,
  });

  return NextResponse.json({ goals });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = goalSchema.safeParse({
      ...body,
      progress: Number(body.progress ?? 0),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const goal = await prisma.goal.create({
      data: {
        userId: user.id,
        title: d.title,
        description: d.description ?? null,
        category: d.category,
        startDate: new Date(`${d.startDate}T00:00:00.000Z`),
        targetDate: new Date(`${d.targetDate}T00:00:00.000Z`),
        priority: d.priority,
        progress: d.progress,
        status: d.status,
      },
    });

    return NextResponse.json({ goal }, { status: 201 });
  } catch (error) {
    console.error("Create goal error:", error);
    return NextResponse.json({ error: "Failed to save goal" }, { status: 500 });
  }
}
