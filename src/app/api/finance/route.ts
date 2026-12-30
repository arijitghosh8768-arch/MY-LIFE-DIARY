import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const financeSchema = z.object({
  transactionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.enum(["income", "expense", "savings", "investment", "deposit", "withdrawal"]),
  amountInr: z.number().positive("Amount must be greater than 0"),
  category: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(250),
  paymentMethod: z.string().trim().max(60).optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "";
  const category = searchParams.get("category") || "";

  const where: Record<string, unknown> = { userId: user.id };
  if (type) where.type = type;
  if (category) where.category = category;

  const transactions = await prisma.financialTransaction.findMany({
    where,
    orderBy: [{ transactionDate: "desc" }, { createdAt: "desc" }],
    take: 200,
  });

  return NextResponse.json({
    transactions: transactions.map((t) => ({
      ...t,
      amountInr: Number(t.amountInr),
    })),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = financeSchema.safeParse({
      ...body,
      amountInr: Number(body.amountInr),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const tx = await prisma.financialTransaction.create({
      data: {
        userId: user.id,
        transactionDate: new Date(`${d.transactionDate}T00:00:00.000Z`),
        type: d.type,
        amountInr: d.amountInr,
        category: d.category,
        description: d.description,
        paymentMethod: d.paymentMethod ?? null,
        notes: d.notes ?? null,
      },
    });

    return NextResponse.json(
      { transaction: { ...tx, amountInr: Number(tx.amountInr) } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create transaction error:", error);
    return NextResponse.json({ error: "Failed to save transaction" }, { status: 500 });
  }
}
