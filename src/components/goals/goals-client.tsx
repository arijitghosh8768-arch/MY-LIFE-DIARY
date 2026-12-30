"use client";

import * as React from "react";
import { Plus, CheckCircle2, Circle, Flame } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface GoalItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  startDate: string;
  targetDate: string;
  priority: string;
  progress: number;
  status: string;
}

interface HabitItem {
  id: string;
  title: string;
  description: string | null;
  frequency: string;
  currentStreak: number;
  longestStreak: number;
  completedToday: boolean;
}

export function GoalsClient() {
  const [goals, setGoals] = React.useState<GoalItem[]>([]);
  const [habits, setHabits] = React.useState<HabitItem[]>([]);
  const [tab, setTab] = React.useState<"goals" | "habits">("goals");
  const [showForm, setShowForm] = React.useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const [goalForm, setGoalForm] = React.useState({
    title: "",
    description: "",
    category: "personal",
    startDate: today,
    targetDate: today,
    priority: "MEDIUM",
    progress: "0",
    status: "IN_PROGRESS",
  });

  const [habitForm, setHabitForm] = React.useState({
    title: "",
    description: "",
    frequency: "DAILY",
  });

  const loadData = React.useCallback(async () => {
    const [gRes, hRes] = await Promise.all([fetch("/api/goals"), fetch("/api/habits")]);
    if (gRes.ok) setGoals((await gRes.json()).goals || []);
    if (hRes.ok) setHabits((await hRes.json()).habits || []);
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleGoalSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(goalForm),
    });
    if (res.ok) {
      setShowForm(false);
      setGoalForm({ ...goalForm, title: "", description: "" });
      loadData();
    }
  }

  async function handleHabitSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(habitForm),
    });
    if (res.ok) {
      setShowForm(false);
      setHabitForm({ ...habitForm, title: "", description: "" });
      loadData();
    }
  }

  async function toggleHabit(id: string) {
    const res = await fetch(`/api/habits/${id}/toggle`, { method: "POST" });
    if (res.ok) loadData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Goals &amp; Habits</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Track long-term goals and build daily consistency.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={tab === "goals" ? "default" : "outline"}
            onClick={() => {
              setTab("goals");
              setShowForm(false);
            }}
          >
            Goals ({goals.length})
          </Button>
          <Button
            size="sm"
            variant={tab === "habits" ? "default" : "outline"}
            onClick={() => {
              setTab("habits");
              setShowForm(false);
            }}
          >
            Habits ({habits.length})
          </Button>
          <Button size="sm" onClick={() => setShowForm((s) => !s)}>
            <Plus className="h-4 w-4" />
            Add {tab === "goals" ? "Goal" : "Habit"}
          </Button>
        </div>
      </div>

      {showForm && tab === "goals" && (
        <Card>
          <CardHeader><CardTitle>New Goal</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleGoalSubmit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  placeholder="Goal title"
                  value={goalForm.title}
                  onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
                  required
                />
                <select
                  value={goalForm.category}
                  onChange={(e) => setGoalForm({ ...goalForm, category: e.target.value })}
                  className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {["personal", "financial", "education", "career", "health", "trading", "other"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={goalForm.priority}
                  onChange={(e) => setGoalForm({ ...goalForm, priority: e.target.value })}
                  className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <option value="LOW">Low Priority</option>
                  <option value="MEDIUM">Medium Priority</option>
                  <option value="HIGH">High Priority</option>
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  type="date"
                  value={goalForm.startDate}
                  onChange={(e) => setGoalForm({ ...goalForm, startDate: e.target.value })}
                  required
                />
                <Input
                  type="date"
                  value={goalForm.targetDate}
                  onChange={(e) => setGoalForm({ ...goalForm, targetDate: e.target.value })}
                  required
                />
                <Input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Progress %"
                  value={goalForm.progress}
                  onChange={(e) => setGoalForm({ ...goalForm, progress: e.target.value })}
                />
              </div>
              <Input
                placeholder="Description (optional)"
                value={goalForm.description}
                onChange={(e) => setGoalForm({ ...goalForm, description: e.target.value })}
              />
              <div className="flex justify-end">
                <Button type="submit">Save Goal</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {showForm && tab === "habits" && (
        <Card>
          <CardHeader><CardTitle>New Daily Habit</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleHabitSubmit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  placeholder="Habit title (e.g., Read 20 pages)"
                  value={habitForm.title}
                  onChange={(e) => setHabitForm({ ...habitForm, title: e.target.value })}
                  required
                />
                <Input
                  placeholder="Description (optional)"
                  value={habitForm.description}
                  onChange={(e) => setHabitForm({ ...habitForm, description: e.target.value })}
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit">Save Habit</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "goals" ? (
        goals.length === 0 ? (
          <Card><CardContent className="py-10 text-center text-sm text-zinc-500">No goals created yet.</CardContent></Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {goals.map((g) => (
              <Card key={g.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">{g.category}</Badge>
                    <Badge variant={g.priority === "HIGH" ? "destructive" : "default"}>{g.priority}</Badge>
                  </div>
                  <CardTitle className="pt-2 text-base">{g.title}</CardTitle>
                  <CardDescription>Target: {g.targetDate.slice(0, 10)}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Progress</span>
                    <span>{g.progress}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-2 rounded-full bg-zinc-900 dark:bg-zinc-100"
                      style={{ width: `${g.progress}%` }}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      ) : habits.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-sm text-zinc-500">No habits tracked yet.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {habits.map((h) => (
            <Card key={h.id}>
              <CardContent className="flex items-center justify-between pt-5">
                <button
                  type="button"
                  onClick={() => toggleHabit(h.id)}
                  className="flex items-center gap-3 text-left"
                >
                  {h.completedToday ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Circle className="h-5 w-5 text-zinc-400" />
                  )}
                  <div>
                    <p className="font-medium">{h.title}</p>
                    {h.description && <p className="text-xs text-zinc-500">{h.description}</p>}
                  </div>
                </button>
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <Flame className="h-4 w-4 text-amber-500" />
                  <span>{h.currentStreak}d streak (best: {h.longestStreak}d)</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
