import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const memorySchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().optional().nullable(),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  location: z.string().trim().max(150).optional().nullable(),
  isMilestone: z.boolean().optional().default(false),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const memories = await prisma.memory.findMany({
    where: { userId: user.id },
    orderBy: [{ eventDate: "desc" }, { createdAt: "desc" }],
    take: 100,
  });

  return NextResponse.json({ memories });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = memorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const memory = await prisma.memory.create({
      data: {
        userId: user.id,
        title: d.title,
        description: d.description ?? null,
        eventDate: new Date(`${d.eventDate}T00:00:00.000Z`),
        location: d.location ?? null,
        isMilestone: d.isMilestone,
      },
    });

    return NextResponse.json({ memory }, { status: 201 });
  } catch (error) {
    console.error("Create memory error:", error);
    return NextResponse.json({ error: "Failed to save memory" }, { status: 500 });
  }
}
