"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SettingsClientProps {
  initialName: string;
  initialEmail: string;
  initialAllowMultiple: boolean;
}

export function SettingsClient({
  initialName,
  initialEmail,
  initialAllowMultiple,
}: SettingsClientProps) {
  const [name, setName] = React.useState(initialName);
  const [allowMultiple, setAllowMultiple] = React.useState(initialAllowMultiple);
  const [savedMsg, setSavedMsg] = React.useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, allowMultipleEntries: allowMultiple }),
    });
    if (res.ok) setSavedMsg("Settings saved.");
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Settings &amp; Privacy</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Manage your profile, journal preferences, and data backups.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile &amp; Journal Preferences</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium">Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Email</label>
              <Input value={initialEmail} disabled />
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={allowMultiple}
                onChange={(e) => setAllowMultiple(e.target.checked)}
              />
              Allow multiple diary entries per date
            </label>
            <div className="flex items-center gap-3">
              <Button type="submit">Save Preferences</Button>
              {savedMsg && <span className="text-xs text-emerald-600">{savedMsg}</span>}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Export &amp; Backup</CardTitle>
          <CardDescription>
            Download a complete copy of your personal diary data.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <a href="/api/export?format=json">
            <Button variant="outline">
              <Download className="h-4 w-4" />
              Export Full Backup (JSON)
            </Button>
          </a>
          <a href="/api/export?format=csv">
            <Button variant="outline">
              <Download className="h-4 w-4" />
              Export Summary (CSV)
            </Button>
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
