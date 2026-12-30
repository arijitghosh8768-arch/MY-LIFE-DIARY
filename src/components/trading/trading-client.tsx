"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils";

interface TradeRecord {
  id: string;
  tradeDate: string;
  broker: string;
  symbol: string;
  instrument: string;
  segment: string;
  side: string;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  grossPnl: number;
  brokerage: number;
  taxesAndCharges: number;
  netPnl: number;
  strategy: string | null;
  lessonsLearned: string | null;
}

export function TradingClient() {
  const [trades, setTrades] = React.useState<TradeRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showForm, setShowForm] = React.useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = React.useState({
    tradeDate: today,
    broker: "Zerodha",
    symbol: "",
    instrument: "options",
    segment: "fno",
    side: "BUY",
    entryPrice: "",
    exitPrice: "",
    quantity: "",
    brokerage: "40",
    taxesAndCharges: "0",
    strategy: "",
    entryReason: "",
    exitReason: "",
    mistakes: "",
    lessonsLearned: "",
  });

  const fetchTrades = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/trading");
      if (res.ok) {
        const data = await res.json();
        setTrades(data.trades || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchTrades();
  }, [fetchTrades]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/trading", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({
        ...form,
        symbol: "",
        entryPrice: "",
        exitPrice: "",
        quantity: "",
        strategy: "",
        entryReason: "",
        exitReason: "",
        mistakes: "",
        lessonsLearned: "",
      });
      fetchTrades();
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/trading/${id}`, { method: "DELETE" });
    if (res.ok) fetchTrades();
  }

  const analytics = React.useMemo(() => {
    const total = trades.length;
    const wins = trades.filter((t) => t.netPnl > 0).length;
    const losses = trades.filter((t) => t.netPnl < 0).length;
    const winRate = total > 0 ? ((wins / total) * 100).toFixed(1) : "0.0";
    const grossPnl = trades.reduce((acc, t) => acc + t.grossPnl, 0);
    const netPnl = trades.reduce((acc, t) => acc + t.netPnl, 0);

    const byBroker = new Map<string, number>();
    const bySegment = new Map<string, number>();
    for (const t of trades) {
      byBroker.set(t.broker, (byBroker.get(t.broker) ?? 0) + t.netPnl);
      bySegment.set(t.segment, (bySegment.get(t.segment) ?? 0) + t.netPnl);
    }

    return {
      total,
      wins,
      losses,
      winRate,
      grossPnl,
      netPnl,
      byBroker: Array.from(byBroker.entries()),
      bySegment: Array.from(bySegment.entries()),
    };
  }, [trades]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Trading Journal</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Dedicated log for index, stock, commodity, options, and futures trades.
          </p>
        </div>
        <Button onClick={() => setShowForm((s) => !s)}>
          <Plus className="h-4 w-4" />
          {showForm ? "Close" : "Log Trade"}
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <Card>
          <CardHeader className="pb-2"><CardDescription>Total Trades</CardDescription></CardHeader>
          <CardContent className="text-lg font-semibold">{analytics.total}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Winning Trades</CardDescription></CardHeader>
          <CardContent className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
            {analytics.wins}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Losing Trades</CardDescription></CardHeader>
          <CardContent className="text-lg font-semibold text-red-600 dark:text-red-400">
            {analytics.losses}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Win Rate</CardDescription></CardHeader>
          <CardContent className="text-lg font-semibold">{analytics.winRate}%</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Gross P&amp;L</CardDescription></CardHeader>
          <CardContent className="text-lg font-semibold">{formatINR(analytics.grossPnl)}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Net P&amp;L</CardDescription></CardHeader>
          <CardContent
            className={`text-lg font-semibold ${
              analytics.netPnl >= 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {formatINR(analytics.netPnl)}
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Record Trade</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-4">
                <Input
                  type="date"
                  value={form.tradeDate}
                  onChange={(e) => setForm({ ...form, tradeDate: e.target.value })}
                  required
                />
                <Input
                  placeholder="Broker (e.g. Zerodha, Dhan)"
                  value={form.broker}
                  onChange={(e) => setForm({ ...form, broker: e.target.value })}
                  required
                />
                <Input
                  placeholder="Symbol (e.g. NIFTY24DEC24500CE)"
                  value={form.symbol}
                  onChange={(e) => setForm({ ...form, symbol: e.target.value })}
                  required
                />
                <select
                  value={form.side}
                  onChange={(e) => setForm({ ...form, side: e.target.value })}
                  className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <option value="BUY">BUY</option>
                  <option value="SELL">SELL</option>
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-5">
                <select
                  value={form.instrument}
                  onChange={(e) => setForm({ ...form, instrument: e.target.value })}
                  className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <option value="index">Index</option>
                  <option value="stock">Stock</option>
                  <option value="commodity">Commodity</option>
                  <option value="options">Options</option>
                  <option value="futures">Futures</option>
                </select>
                <select
                  value={form.segment}
                  onChange={(e) => setForm({ ...form, segment: e.target.value })}
                  className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <option value="equity">Equity</option>
                  <option value="fno">F&amp;O</option>
                  <option value="commodity">Commodity</option>
                  <option value="currency">Currency</option>
                </select>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Entry Price"
                  value={form.entryPrice}
                  onChange={(e) => setForm({ ...form, entryPrice: e.target.value })}
                  required
                />
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Exit Price"
                  value={form.exitPrice}
                  onChange={(e) => setForm({ ...form, exitPrice: e.target.value })}
                  required
                />
                <Input
                  type="number"
                  min="1"
                  placeholder="Quantity"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Brokerage (INR)"
                  value={form.brokerage}
                  onChange={(e) => setForm({ ...form, brokerage: e.target.value })}
                />
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Taxes & Charges (INR)"
                  value={form.taxesAndCharges}
                  onChange={(e) => setForm({ ...form, taxesAndCharges: e.target.value })}
                />
                <Input
                  placeholder="Strategy (e.g. VWAP Breakout)"
                  value={form.strategy}
                  onChange={(e) => setForm({ ...form, strategy: e.target.value })}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  placeholder="Mistakes (if any)"
                  value={form.mistakes}
                  onChange={(e) => setForm({ ...form, mistakes: e.target.value })}
                />
                <Input
                  placeholder="Lessons learned"
                  value={form.lessonsLearned}
                  onChange={(e) => setForm({ ...form, lessonsLearned: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Trade</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Broker & Segment Breakdown */}
      {(analytics.byBroker.length > 0 || analytics.bySegment.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Broker-wise Net P&amp;L</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {analytics.byBroker.map(([broker, pnl]) => (
                <div key={broker} className="flex justify-between text-sm">
                  <span>{broker}</span>
                  <span className={pnl >= 0 ? "text-emerald-600 font-medium" : "text-red-600 font-medium"}>
                    {formatINR(pnl)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Segment-wise Net P&amp;L</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {analytics.bySegment.map(([seg, pnl]) => (
                <div key={seg} className="flex justify-between text-sm uppercase">
                  <span>{seg}</span>
                  <span className={pnl >= 0 ? "text-emerald-600 font-medium" : "text-red-600 font-medium"}>
                    {formatINR(pnl)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Trades Table */}
      <Card>
        <CardHeader><CardTitle>Trade Log</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-24 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          ) : trades.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-500">No trades recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200 text-xs text-zinc-500 dark:border-zinc-800">
                  <tr>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Symbol</th>
                    <th className="py-2 pr-3">Broker</th>
                    <th className="py-2 pr-3">Side</th>
                    <th className="py-2 pr-3 text-right">Qty</th>
                    <th className="py-2 pr-3 text-right">Net P&amp;L</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {trades.map((t) => (
                    <tr key={t.id}>
                      <td className="py-2.5 pr-3 text-xs text-zinc-500">{t.tradeDate.slice(0, 10)}</td>
                      <td className="py-2.5 pr-3 font-medium">{t.symbol}</td>
                      <td className="py-2.5 pr-3 text-xs">{t.broker}</td>
                      <td className="py-2.5 pr-3">
                        <Badge variant={t.side === "BUY" ? "success" : "destructive"}>{t.side}</Badge>
                      </td>
                      <td className="py-2.5 pr-3 text-right">{t.quantity}</td>
                      <td
                        className={`py-2.5 pr-3 text-right font-semibold ${
                          t.netPnl >= 0 ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {formatINR(t.netPnl)}
                      </td>
                      <td className="py-2.5 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(t.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
