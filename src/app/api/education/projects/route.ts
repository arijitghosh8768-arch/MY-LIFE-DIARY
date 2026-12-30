import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const projectSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().optional().nullable(),
  category: z.enum(["education", "career", "personal"]).default("career"),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "ON_HOLD"]).default("NOT_STARTED"),
  progress: z.number().int().min(0).max(100).default(0),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    orderBy: [{ updatedAt: "desc" }],
    take: 100,
  });

  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = projectSchema.safeParse({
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
    const project = await prisma.project.create({
      data: {
        userId: user.id,
        title: d.title,
        description: d.description ?? null,
        category: d.category,
        status: d.status,
        progress: d.progress,
      },
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error("Create project error:", error);
    return NextResponse.json({ error: "Failed to save project" }, { status: 500 });
  }
}
