"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Search, Trash2, Edit3, Lock, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JournalForm, MOODS, type JournalEntryData } from "./journal-form";

interface EntryRecord extends JournalEntryData {
  id: string;
  entryNumber: number;
  dayOfWeek: string;
  createdAt: string;
  updatedAt: string;
}

export function JournalClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialNew = searchParams.get("new") === "1";
  const initialDate = searchParams.get("date") || "";

  const [entries, setEntries] = React.useState<EntryRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState(initialQuery);
  const [moodFilter, setMoodFilter] = React.useState("");
  const [dateFilter, setDateFilter] = React.useState(initialDate);
  const [showDrafts, setShowDrafts] = React.useState(false);

  const [editingEntry, setEditingEntry] = React.useState<Partial<JournalEntryData> | null>(
    initialNew ? { entryDate: initialDate || undefined } : null
  );
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  const fetchEntries = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (moodFilter) params.set("mood", moodFilter);
    if (dateFilter) params.set("date", dateFilter);
    if (showDrafts) params.set("includeDrafts", "true");

    try {
      const res = await fetch(`/api/journal?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries || []);
      }
    } finally {
      setLoading(false);
    }
  }, [query, moodFilter, dateFilter, showDrafts]);

  React.useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  async function handleDelete(id: string) {
    const res = await fetch(`/api/journal/${id}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteId(null);
      fetchEntries();
    }
  }

  if (editingEntry !== null) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{editingEntry.id ? "Edit Journal Entry" : "New Journal Entry"}</CardTitle>
          <CardDescription>
            Document your day, thoughts, lessons, and gratitude.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <JournalForm
            initialData={editingEntry}
            onSaved={() => {
              setEditingEntry(null);
              fetchEntries();
            }}
            onCancel={() => setEditingEntry(null)}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Daily Journal</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Your private daily record of experiences, lessons, and gratitude.
          </p>
        </div>
        <Button onClick={() => setEditingEntry({})}>
          <Plus className="h-4 w-4" />
          New Entry
        </Button>
      </div>

      <Card>
        <CardContent className="pt-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
              <Input
                placeholder="Search journal..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-8"
              />
            </div>

            <select
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value)}
              className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <option value="">All Moods</option>
              {MOODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />

            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={showDrafts}
                onChange={(e) => setShowDrafts(e.target.checked)}
                className="rounded border-zinc-300"
              />
              Include saved drafts
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Entries List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No journal entries match your filters yet.
            </p>
            <Button className="mt-4" onClick={() => setEditingEntry({})}>
              Write Your First Entry
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <Card key={entry.id}>
              <CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-zinc-500">
                      #{entry.entryNumber}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-zinc-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {entry.entryDate.slice(0, 10)} ({entry.dayOfWeek})
                    </span>
                    <Badge variant="secondary">{entry.mood}</Badge>
                    <Badge variant="default">{entry.dailyRating}/10</Badge>
                    {entry.isDraft && <Badge variant="destructive">Draft</Badge>}
                    {entry.isPrivate && (
                      <Lock className="h-3.5 w-3.5 text-zinc-400" aria-label="Private" />
                    )}
                  </div>
                  <h3 className="text-base font-medium">{entry.shortSummary}</h3>
                  {entry.whatHappened && (
                    <p className="line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">
                      {entry.whatHappened}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingEntry(entry)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteId(entry.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>Delete Journal Entry?</CardTitle>
              <CardDescription>
                This action cannot be undone. The entry will be permanently removed.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setDeleteId(null)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={() => handleDelete(deleteId)}>
                Delete
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
