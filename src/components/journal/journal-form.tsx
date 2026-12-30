"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RichTextEditor } from "./rich-text-editor";

export const MOODS = [
  "Happy",
  "Calm",
  "Focused",
  "Grateful",
  "Energetic",
  "Neutral",
  "Tired",
  "Stressed",
  "Anxious",
  "Sad",
];

export interface JournalEntryData {
  id?: string;
  entryDate: string;
  mood: string;
  dailyRating: number;
  shortSummary: string;
  whatHappened: string;
  importantActivities: string;
  memorableEvents: string;
  personalThoughts: string;
  challengesFaced: string;
  decisionsMade: string;
  biggestLesson: string;
  tomorrowPriorities: string;
  gratitude: string;
  isPrivate: boolean;
  isDraft: boolean;
}

interface JournalFormProps {
  initialData?: Partial<JournalEntryData>;
  onSaved: () => void;
  onCancel: () => void;
}

export function JournalForm({ initialData, onSaved, onCancel }: JournalFormProps) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [form, setForm] = React.useState<JournalEntryData>({
    id: initialData?.id,
    entryDate: initialData?.entryDate?.slice(0, 10) || todayStr,
    mood: initialData?.mood || "Calm",
    dailyRating: initialData?.dailyRating ?? 7,
    shortSummary: initialData?.shortSummary || "",
    whatHappened: initialData?.whatHappened || "",
    importantActivities: initialData?.importantActivities || "",
    memorableEvents: initialData?.memorableEvents || "",
    personalThoughts: initialData?.personalThoughts || "",
    challengesFaced: initialData?.challengesFaced || "",
    decisionsMade: initialData?.decisionsMade || "",
    biggestLesson: initialData?.biggestLesson || "",
    tomorrowPriorities: initialData?.tomorrowPriorities || "",
    gratitude: initialData?.gratitude || "",
    isPrivate: initialData?.isPrivate ?? true,
    isDraft: initialData?.isDraft ?? false,
  });

  const [saving, setSaving] = React.useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = React.useState<string>("");
  const [error, setError] = React.useState("");

  // Auto-save draft to localStorage every 3 seconds when typing
  const draftKey = `mld_journal_draft_${form.id ?? "new"}`;
  React.useEffect(() => {
    if (!form.shortSummary && !form.whatHappened && !form.personalThoughts) return;
    const timer = setTimeout(() => {
      localStorage.setItem(draftKey, JSON.stringify(form));
      setAutoSaveStatus("Draft auto-saved locally");
    }, 2000);
    return () => clearTimeout(timer);
  }, [form, draftKey]);

  async function handleSubmit(e: React.FormEvent, asDraft = false) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = { ...form, isDraft: asDraft };
    try {
      const url = form.id ? `/api/journal/${form.id}` : "/api/journal";
      const method = form.id ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save entry");
        setSaving(false);
        return;
      }
      localStorage.removeItem(draftKey);
      onSaved();
    } catch {
      setError("Network error while saving.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-5">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium">Date</label>
          <Input
            type="date"
            value={form.entryDate}
            onChange={(e) => setForm({ ...form, entryDate: e.target.value })}
            required
          />
        </div>

        <div className="space-y-1.5">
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

        <div className="space-y-1.5">
          <label className="text-xs font-medium">Daily Rating (1–10): {form.dailyRating}</label>
          <input
            type="range"
            min={1}
            max={10}
            value={form.dailyRating}
            onChange={(e) => setForm({ ...form, dailyRating: Number(e.target.value) })}
            className="w-full accent-zinc-900 dark:accent-zinc-100"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium">Short Daily Summary *</label>
        <Input
          placeholder="One-line summary of your day..."
          value={form.shortSummary}
          onChange={(e) => setForm({ ...form, shortSummary: e.target.value })}
          maxLength={300}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium">What happened today?</label>
        <RichTextEditor
          value={form.whatHappened}
          onChange={(v) => setForm({ ...form, whatHappened: v })}
          placeholder="Describe the events of your day..."
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium">Important Activities</label>
          <RichTextEditor
            value={form.importantActivities}
            onChange={(v) => setForm({ ...form, importantActivities: v })}
            minHeight="90px"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium">Memorable Events</label>
          <RichTextEditor
            value={form.memorableEvents}
            onChange={(v) => setForm({ ...form, memorableEvents: v })}
            minHeight="90px"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium">Personal Thoughts</label>
        <RichTextEditor
          value={form.personalThoughts}
          onChange={(v) => setForm({ ...form, personalThoughts: v })}
          minHeight="100px"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium">Challenges Faced</label>
          <RichTextEditor
            value={form.challengesFaced}
            onChange={(v) => setForm({ ...form, challengesFaced: v })}
            minHeight="90px"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium">Decisions Made</label>
          <RichTextEditor
            value={form.decisionsMade}
            onChange={(v) => setForm({ ...form, decisionsMade: v })}
            minHeight="90px"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium">Biggest Lesson</label>
          <Input
            value={form.biggestLesson}
            onChange={(e) => setForm({ ...form, biggestLesson: e.target.value })}
            placeholder="Key takeaway..."
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium">Tomorrow&apos;s Priorities</label>
          <Input
            value={form.tomorrowPriorities}
            onChange={(e) => setForm({ ...form, tomorrowPriorities: e.target.value })}
            placeholder="Top 1-3 priorities..."
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium">Gratitude</label>
          <Input
            value={form.gratitude}
            onChange={(e) => setForm({ ...form, gratitude: e.target.value })}
            placeholder="What are you grateful for?"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={form.isPrivate}
              onChange={(e) => setForm({ ...form, isPrivate: e.target.checked })}
              className="rounded border-zinc-300"
            />
            Private entry
          </label>
          {autoSaveStatus && (
            <span className="text-xs text-zinc-400">{autoSaveStatus}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={(e) => handleSubmit(e, true)}
            disabled={saving}
          >
            Save Draft
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : form.id ? "Update Entry" : "Publish Entry"}
          </Button>
        </div>
      </div>
    </form>
  );
}
