import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const thoughtSchema = z.object({
  reflectionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  mood: z.string().trim().min(1).max(40),
  emotionIntensity: z.number().int().min(1).max(10).optional().nullable(),
  category: z.enum(["reflection", "stress", "happiness", "decision", "gratitude"]),
  title: z.string().trim().min(1).max(200),
  content: z.string().trim().min(1),
  isPrivate: z.boolean().optional().default(true),
});

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || "";
  const mood = searchParams.get("mood") || "";

  const where: Record<string, unknown> = { userId: user.id };
  if (category) where.category = category;
  if (mood) where.mood = mood;

  const reflections = await prisma.personalReflection.findMany({
    where,
    orderBy: [{ reflectionDate: "desc" }, { createdAt: "desc" }],
    take: 100,
  });

  return NextResponse.json({ reflections });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = thoughtSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const reflection = await prisma.personalReflection.create({
      data: {
        userId: user.id,
        reflectionDate: new Date(`${d.reflectionDate}T00:00:00.000Z`),
        mood: d.mood,
        emotionIntensity: d.emotionIntensity ?? null,
        category: d.category,
        title: d.title,
        content: d.content,
        isPrivate: d.isPrivate,
      },
    });

    return NextResponse.json({ reflection }, { status: 201 });
  } catch (error) {
    console.error("Create reflection error:", error);
    return NextResponse.json({ error: "Failed to save reflection" }, { status: 500 });
  }
}
