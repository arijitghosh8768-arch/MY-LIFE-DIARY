import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { GoalsClient } from "@/components/goals/goals-client";

export const instant = false;

export default async function GoalsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <GoalsClient />
    </AppShell>
  );
}
