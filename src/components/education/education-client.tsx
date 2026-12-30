"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface LearningLog {
  id: string;
  logDate: string;
  subject: string;
  topic: string;
  skillsLearned: string | null;
  durationMinutes: number;
  entryType: string;
}

interface ProjectItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: string;
  progress: number;
}

export function EducationClient() {
  const [logs, setLogs] = React.useState<LearningLog[]>([]);
  const [projects, setProjects] = React.useState<ProjectItem[]>([]);
  const [tab, setTab] = React.useState<"logs" | "projects">("logs");
  const [showForm, setShowForm] = React.useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const [logForm, setLogForm] = React.useState({
    logDate: today,
    subject: "",
    topic: "",
    skillsLearned: "",
    durationMinutes: "60",
    entryType: "study",
  });

  const [projForm, setProjForm] = React.useState({
    title: "",
    description: "",
    category: "career",
    status: "IN_PROGRESS",
    progress: "25",
  });

  const loadData = React.useCallback(async () => {
    const [lRes, pRes] = await Promise.all([
      fetch("/api/education/logs"),
      fetch("/api/education/projects"),
    ]);
    if (lRes.ok) setLogs((await lRes.json()).logs || []);
    if (pRes.ok) setProjects((await pRes.json()).projects || []);
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleLogSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/education/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(logForm),
    });
    if (res.ok) {
      setShowForm(false);
      setLogForm({ ...logForm, subject: "", topic: "", skillsLearned: "" });
      loadData();
    }
  }

  async function handleProjSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/education/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(projForm),
    });
    if (res.ok) {
      setShowForm(false);
      setProjForm({ ...projForm, title: "", description: "" });
      loadData();
    }
  }

  const totalMinutes = logs.reduce((acc, l) => acc + l.durationMinutes, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Education &amp; Career</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Total logged study time: {(totalMinutes / 60).toFixed(1)} hours
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={tab === "logs" ? "default" : "outline"}
            onClick={() => {
              setTab("logs");
              setShowForm(false);
            }}
          >
            Learning Logs ({logs.length})
          </Button>
          <Button
            size="sm"
            variant={tab === "projects" ? "default" : "outline"}
            onClick={() => {
              setTab("projects");
              setShowForm(false);
            }}
          >
            Projects ({projects.length})
          </Button>
          <Button size="sm" onClick={() => setShowForm((s) => !s)}>
            <Plus className="h-4 w-4" />
            Add {tab === "logs" ? "Log" : "Project"}
          </Button>
        </div>
      </div>

      {showForm && tab === "logs" && (
        <Card>
          <CardHeader><CardTitle>New Learning Log</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleLogSubmit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  type="date"
                  value={logForm.logDate}
                  onChange={(e) => setLogForm({ ...logForm, logDate: e.target.value })}
                  required
                />
                <select
                  value={logForm.entryType}
                  onChange={(e) => setLogForm({ ...logForm, entryType: e.target.value })}
                  className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <option value="study">Study</option>
                  <option value="course">Course</option>
                  <option value="certification">Certification</option>
                  <option value="internship">Internship</option>
                  <option value="milestone">Career Milestone</option>
                </select>
                <Input
                  type="number"
                  min="1"
                  placeholder="Duration (minutes)"
                  value={logForm.durationMinutes}
                  onChange={(e) => setLogForm({ ...logForm, durationMinutes: e.target.value })}
                  required
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  placeholder="Subject"
                  value={logForm.subject}
                  onChange={(e) => setLogForm({ ...logForm, subject: e.target.value })}
                  required
                />
                <Input
                  placeholder="Topic"
                  value={logForm.topic}
                  onChange={(e) => setLogForm({ ...logForm, topic: e.target.value })}
                  required
                />
                <Input
                  placeholder="Skills learned"
                  value={logForm.skillsLearned}
                  onChange={(e) => setLogForm({ ...logForm, skillsLearned: e.target.value })}
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit">Save Log</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {showForm && tab === "projects" && (
        <Card>
          <CardHeader><CardTitle>New Project</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleProjSubmit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  placeholder="Project title"
                  value={projForm.title}
                  onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                  required
                />
                <select
                  value={projForm.status}
                  onChange={(e) => setProjForm({ ...projForm, status: e.target.value })}
                  className="flex h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <option value="NOT_STARTED">Not Started</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="ON_HOLD">On Hold</option>
                </select>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Progress %"
                  value={projForm.progress}
                  onChange={(e) => setProjForm({ ...projForm, progress: e.target.value })}
                />
              </div>
              <Input
                placeholder="Description"
                value={projForm.description}
                onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
              />
              <div className="flex justify-end">
                <Button type="submit">Save Project</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "logs" ? (
        logs.length === 0 ? (
          <Card><CardContent className="py-10 text-center text-sm text-zinc-500">No learning logs yet.</CardContent></Card>
        ) : (
          <div className="space-y-3">
            {logs.map((l) => (
              <Card key={l.id}>
                <CardContent className="flex items-center justify-between pt-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{l.entryType}</Badge>
                      <span className="text-xs text-zinc-500">{l.logDate.slice(0, 10)}</span>
                    </div>
                    <p className="mt-1 font-medium">{l.subject} — {l.topic}</p>
                    {l.skillsLearned && (
                      <p className="text-xs text-zinc-500">Skills: {l.skillsLearned}</p>
                    )}
                  </div>
                  <Badge>{l.durationMinutes} min</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      ) : projects.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-sm text-zinc-500">No projects yet.</CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <Card key={p.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{p.title}</CardTitle>
                  <Badge variant={p.status === "COMPLETED" ? "success" : "secondary"}>
                    {p.status.replace("_", " ")}
                  </Badge>
                </div>
                {p.description && <CardDescription>{p.description}</CardDescription>}
              </CardHeader>
              <CardContent>
                <div className="flex justify-between text-xs mb-1">
                  <span>Progress</span>
                  <span>{p.progress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    className="h-2 rounded-full bg-zinc-900 dark:bg-zinc-100"
                    style={{ width: `${p.progress}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
