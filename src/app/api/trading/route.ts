import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const tradeSchema = z.object({
  tradeDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  broker: z.string().trim().min(1).max(80),
  symbol: z.string().trim().min(1).max(40).toUpperCase(),
  instrument: z.enum(["index", "stock", "commodity", "options", "futures"]),
  segment: z.enum(["equity", "fno", "commodity", "currency"]),
  side: z.enum(["BUY", "SELL"]),
  entryPrice: z.number().positive(),
  exitPrice: z.number().positive(),
  quantity: z.number().int().positive(),
  brokerage: z.number().min(0).default(0),
  taxesAndCharges: z.number().min(0).default(0),
  strategy: z.string().trim().max(120).optional().nullable(),
  entryReason: z.string().optional().nullable(),
  exitReason: z.string().optional().nullable(),
  mistakes: z.string().optional().nullable(),
  lessonsLearned: z.string().optional().nullable(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const trades = await prisma.tradingRecord.findMany({
    where: { userId: user.id },
    orderBy: [{ tradeDate: "desc" }, { createdAt: "desc" }],
    take: 200,
  });

  return NextResponse.json({
    trades: trades.map((t) => ({
      ...t,
      entryPrice: Number(t.entryPrice),
      exitPrice: Number(t.exitPrice),
      grossPnl: Number(t.grossPnl),
      brokerage: Number(t.brokerage),
      taxesAndCharges: Number(t.taxesAndCharges),
      netPnl: Number(t.netPnl),
    })),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = tradeSchema.safeParse({
      ...body,
      entryPrice: Number(body.entryPrice),
      exitPrice: Number(body.exitPrice),
      quantity: Number(body.quantity),
      brokerage: Number(body.brokerage || 0),
      taxesAndCharges: Number(body.taxesAndCharges || 0),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid trade input" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const grossPnl =
      d.side === "BUY"
        ? (d.exitPrice - d.entryPrice) * d.quantity
        : (d.entryPrice - d.exitPrice) * d.quantity;
    const netPnl = grossPnl - d.brokerage - d.taxesAndCharges;

    const trade = await prisma.tradingRecord.create({
      data: {
        userId: user.id,
        tradeDate: new Date(`${d.tradeDate}T00:00:00.000Z`),
        broker: d.broker,
        symbol: d.symbol,
        instrument: d.instrument,
        segment: d.segment,
        side: d.side,
        entryPrice: d.entryPrice,
        exitPrice: d.exitPrice,
        quantity: d.quantity,
        grossPnl,
        brokerage: d.brokerage,
        taxesAndCharges: d.taxesAndCharges,
        netPnl,
        strategy: d.strategy ?? null,
        entryReason: d.entryReason ?? null,
        exitReason: d.exitReason ?? null,
        mistakes: d.mistakes ?? null,
        lessonsLearned: d.lessonsLearned ?? null,
      },
    });

    return NextResponse.json(
      {
        trade: {
          ...trade,
          entryPrice: Number(trade.entryPrice),
          exitPrice: Number(trade.exitPrice),
          grossPnl: Number(trade.grossPnl),
          brokerage: Number(trade.brokerage),
          taxesAndCharges: Number(trade.taxesAndCharges),
          netPnl: Number(trade.netPnl),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create trade error:", error);
    return NextResponse.json({ error: "Failed to save trade" }, { status: 500 });
  }
}
