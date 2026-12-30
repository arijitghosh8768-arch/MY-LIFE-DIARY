"use client";

import * as React from "react";
import { Plus, Trash2, Lock } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MOODS } from "@/components/journal/journal-form";

const CATEGORIES = [
  { value: "reflection", label: "Personal Reflection" },
  { value: "stress", label: "Stressful Experience" },
  { value: "happiness", label: "Happiness & Joy" },
  { value: "decision", label: "Personal Decision" },
  { value: "gratitude", label: "Gratitude" },
];

interface Reflection {
  id: string;
  reflectionDate: string;
  mood: string;
  emotionIntensity: number | null;
  category: string;
  title: string;
  content: string;
  isPrivate: boolean;
}

export function ThoughtsClient() {
  const [reflections, setReflections] = React.useState<Reflection[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showForm, setShowForm] = React.useState(false);
  const [period, setPeriod] = React.useState<"7d" | "30d">("30d");

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = React.useState({
    reflectionDate: today,
    mood: "Calm",
    emotionIntensity: 7,
    category: "reflection",
    title: "",
    content: "",
    isPrivate: true,
  });

  const fetchReflections = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/thoughts");
      if (res.ok) {
        const data = await res.json();
        setReflections(data.reflections || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchReflections();
  }, [fetchReflections]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/thoughts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({ ...form, title: "", content: "" });
      fetchReflections();
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/thoughts/${id}`, { method: "DELETE" });
    if (res.ok) fetchReflections();
  }

  const moodChartData = React.useMemo(() => {
    const days = period === "7d" ? 7 : 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const counts = new Map<string, number>();
    for (const r of reflections) {
      if (new Date(r.reflectionDate) >= cutoff) {
        counts.set(r.mood, (counts.get(r.mood) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries()).map(([mood, count]) => ({ mood, count }));
  }, [reflections, period]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Personal Thoughts &amp; Emotions</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Private space for reflections, stress, happiness, decisions, and gratitude.
          </p>
        </div>
        <Button onClick={() => setShowForm((s) => !s)}>
          <Plus className="h-4 w-4" />
          {showForm ? "Close Form" : "New Reflection"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Record Personal Thought</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium">Date</label>
                  <Input
                    type="date"
                    value={form.reflectionDate}
                    onChange={(e) => setForm({ ...form, reflectionDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Mood</label>
                  <select
                    value={form.mood}
                    onChange={(e) => setForm({ ...form, mood: e.target.value })}
                    className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    {MOODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">
                    Intensity: {form.emotionIntensity}/10
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={form.emotionIntensity}
                    onChange={(e) =>
                      setForm({ ...form, emotionIntensity: Number(e.target.value) })
                    }
                    className="w-full accent-zinc-900 dark:accent-zinc-100"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Title</label>
                <Input
                  placeholder="What is on your mind?"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Reflection</label>
                <textarea
                  rows={4}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Write freely..."
                  className="w-full rounded-lg border border-zinc-200 bg-transparent p-3 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:border-zinc-800 dark:focus:ring-zinc-300"
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Reflection</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Mood Analytics */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Mood Analytics</CardTitle>
            <CardDescription>Distribution of your recorded moods</CardDescription>
          </div>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={period === "7d" ? "default" : "outline"}
              onClick={() => setPeriod("7d")}
            >
              Weekly
            </Button>
            <Button
              size="sm"
              variant={period === "30d" ? "default" : "outline"}
              onClick={() => setPeriod("30d")}
            >
              Monthly
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {moodChartData.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              No mood data for this period yet.
            </p>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={moodChartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="mood" fontSize={12} />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#18181b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reflections List */}
      {loading ? (
        <div className="h-24 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />
      ) : reflections.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-zinc-500">
            No personal reflections recorded yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reflections.map((r) => (
            <Card key={r.id}>
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{r.category}</Badge>
                    <Badge>{r.mood}</Badge>
                    {r.isPrivate && <Lock className="h-3 w-3 text-zinc-400" />}
                  </div>
                  <CardTitle className="text-base">{r.title}</CardTitle>
                  <CardDescription>{r.reflectionDate.slice(0, 10)}</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(r.id)}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-300">
                  {r.content}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
