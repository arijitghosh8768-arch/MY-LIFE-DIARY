"use client";

import * as React from "react";
import { Plus, Award, MapPin, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface MemoryItem {
  id: string;
  title: string;
  description: string | null;
  eventDate: string;
  location: string | null;
  isMilestone: boolean;
}

interface AchievementItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  achievedAt: string;
}

export function MemoriesClient() {
  const [memories, setMemories] = React.useState<MemoryItem[]>([]);
  const [achievements, setAchievements] = React.useState<AchievementItem[]>([]);
  const [activeTab, setActiveTab] = React.useState<"memories" | "achievements">("memories");
  const [showForm, setShowForm] = React.useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const [memForm, setMemForm] = React.useState({
    title: "",
    description: "",
    eventDate: today,
    location: "",
    isMilestone: false,
  });

  const [achForm, setAchForm] = React.useState({
    title: "",
    description: "",
    category: "personal",
    achievedAt: today,
  });

  const loadData = React.useCallback(async () => {
    const [mRes, aRes] = await Promise.all([
      fetch("/api/memories"),
      fetch("/api/achievements"),
    ]);
    if (mRes.ok) {
      const mData = await mRes.json();
      setMemories(mData.memories || []);
    }
    if (aRes.ok) {
      const aData = await aRes.json();
      setAchievements(aData.achievements || []);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleMemorySubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/memories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(memForm),
    });
    if (res.ok) {
      setShowForm(false);
      setMemForm({ title: "", description: "", eventDate: today, location: "", isMilestone: false });
      loadData();
    }
  }

  async function handleAchievementSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/achievements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(achForm),
    });
    if (res.ok) {
      setShowForm(false);
      setAchForm({ title: "", description: "", category: "personal", achievedAt: today });
      loadData();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Memories &amp; Achievements</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Preserve memorable moments and celebrate your milestones.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={activeTab === "memories" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setActiveTab("memories");
              setShowForm(false);
            }}
          >
            Memories ({memories.length})
          </Button>
          <Button
            variant={activeTab === "achievements" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setActiveTab("achievements");
              setShowForm(false);
            }}
          >
            Achievements ({achievements.length})
          </Button>
          <Button size="sm" onClick={() => setShowForm((s) => !s)}>
            <Plus className="h-4 w-4" />
            Add {activeTab === "memories" ? "Memory" : "Achievement"}
          </Button>
        </div>
      </div>

      {showForm && activeTab === "memories" && (
        <Card>
          <CardHeader>
            <CardTitle>Add Memory</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleMemorySubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  placeholder="Memory title"
                  value={memForm.title}
                  onChange={(e) => setMemForm({ ...memForm, title: e.target.value })}
                  required
                />
                <Input
                  type="date"
                  value={memForm.eventDate}
                  onChange={(e) => setMemForm({ ...memForm, eventDate: e.target.value })}
                  required
                />
                <Input
                  placeholder="Location (optional)"
                  value={memForm.location}
                  onChange={(e) => setMemForm({ ...memForm, location: e.target.value })}
                />
              </div>
              <textarea
                rows={3}
                placeholder="Describe this moment..."
                value={memForm.description}
                onChange={(e) => setMemForm({ ...memForm, description: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 bg-transparent p-3 text-sm dark:border-zinc-800"
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={memForm.isMilestone}
                    onChange={(e) => setMemForm({ ...memForm, isMilestone: e.target.checked })}
                  />
                  Mark as life milestone
                </label>
                <Button type="submit">Save Memory</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {showForm && activeTab === "achievements" && (
        <Card>
          <CardHeader>
            <CardTitle>Add Achievement</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAchievementSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  placeholder="Achievement title"
                  value={achForm.title}
                  onChange={(e) => setAchForm({ ...achForm, title: e.target.value })}
                  required
                />
                <select
                  value={achForm.category}
                  onChange={(e) => setAchForm({ ...achForm, category: e.target.value })}
                  className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {["personal", "career", "education", "financial", "trading", "health"].map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>
                <Input
                  type="date"
                  value={achForm.achievedAt}
                  onChange={(e) => setAchForm({ ...achForm, achievedAt: e.target.value })}
                  required
                />
              </div>
              <textarea
                rows={2}
                placeholder="Details (optional)"
                value={achForm.description}
                onChange={(e) => setAchForm({ ...achForm, description: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 bg-transparent p-3 text-sm dark:border-zinc-800"
              />
              <div className="flex justify-end">
                <Button type="submit">Save Achievement</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === "memories" ? (
        memories.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-zinc-500">
              No memories recorded yet.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {memories.map((m) => (
              <Card key={m.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">{m.title}</CardTitle>
                      {m.isMilestone && (
                        <Badge variant="success">
                          <Star className="mr-1 h-3 w-3" /> Milestone
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-zinc-500">{m.eventDate.slice(0, 10)}</span>
                  </div>
                  {m.location && (
                    <CardDescription className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {m.location}
                    </CardDescription>
                  )}
                </CardHeader>
                {m.description && (
                  <CardContent>
                    <p className="text-sm text-zinc-600 dark:text-zinc-300">{m.description}</p>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )
      ) : achievements.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-zinc-500">
            No achievements recorded yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => (
            <Card key={a.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Award className="h-5 w-5 text-amber-500" />
                  <Badge variant="secondary">{a.category}</Badge>
                </div>
                <CardTitle className="pt-2 text-base">{a.title}</CardTitle>
                <CardDescription>{a.achievedAt.slice(0, 10)}</CardDescription>
              </CardHeader>
              {a.description && (
                <CardContent>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">{a.description}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
