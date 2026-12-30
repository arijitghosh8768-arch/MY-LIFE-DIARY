import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { JournalClient } from "@/components/journal/journal-client";

export const instant = false;

export default async function JournalPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell user={user}>
      <Suspense fallback={<div className="text-sm text-zinc-500">Loading journal...</div>}>
        <JournalClient />
      </Suspense>
    </AppShell>
  );
}
