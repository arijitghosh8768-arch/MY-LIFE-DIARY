"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface CalendarEntry {
  id: string;
  entryDate: string;
  mood: string;
  dailyRating: number;
  shortSummary: string;
}

export function CalendarClient({ entries }: { entries: CalendarEntry[] }) {
  const router = useRouter();
  const [currentDate, setCurrentDate] = React.useState(() => new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const entryMap = React.useMemo(() => {
    const map = new Map<string, CalendarEntry>();
    for (const e of entries) {
      map.set(e.entryDate.slice(0, 10), e);
    }
    return map;
  }, [entries]);

  const monthLabel = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  function prevMonth() {
    setCurrentDate(new Date(year, month - 1, 1));
  }

  function nextMonth() {
    setCurrentDate(new Date(year, month + 1, 1));
  }

  function handleDateClick(day: number) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const existing = entryMap.get(dateStr);
    if (existing) {
      router.push(`/journal?date=${dateStr}`);
    } else {
      router.push(`/journal?new=1&date=${dateStr}`);
    }
  }

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Calendar</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Click any date to view its journal entry or create a new one.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={prevMonth} aria-label="Previous month">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-36 text-center text-sm font-medium">{monthLabel}</span>
          <Button variant="outline" size="icon" onClick={nextMonth} aria-label="Next month">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-zinc-500">
            Monthly Journal Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-zinc-500 pb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {cells.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="h-20 rounded-lg bg-zinc-50/50 dark:bg-zinc-900/30" />;
              }

              const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const entry = entryMap.get(dateStr);

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => handleDateClick(day)}
                  className="flex h-20 flex-col items-start justify-between rounded-lg border border-zinc-200/80 p-2 text-left transition-colors hover:bg-zinc-50 dark:border-zinc-800/80 dark:hover:bg-zinc-800/60"
                >
                  <span className="text-xs font-semibold">{day}</span>
                  {entry ? (
                    <div className="w-full space-y-1">
                      <Badge variant="secondary" className="w-full justify-center truncate text-[10px]">
                        {entry.mood}
                      </Badge>
                      <p className="truncate text-[10px] text-zinc-500">
                        {entry.dailyRating}/10
                      </p>
                    </div>
                  ) : (
                    <span className="text-[10px] text-zinc-400">No entry</span>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
