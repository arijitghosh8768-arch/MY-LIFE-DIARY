import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { MemoriesClient } from "@/components/memories/memories-client";

export const instant = false;

export default async function MemoriesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <MemoriesClient />
    </AppShell>
  );
}
