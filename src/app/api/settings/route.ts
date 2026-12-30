import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const settingsSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  theme: z.enum(["light", "dark", "system"]).optional(),
  currencyPreference: z.string().trim().min(3).max(5).optional(),
  allowMultipleEntries: z.boolean().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid settings" },
        { status: 400 }
      );
    }

    const { name, ...settingFields } = parsed.data;
    if (name) {
      await prisma.user.update({ where: { id: user.id }, data: { name } });
    }

    await prisma.applicationSetting.upsert({
      where: { userId: user.id },
      update: settingFields,
      create: { userId: user.id, ...settingFields },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Settings update error:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
