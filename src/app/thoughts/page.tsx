import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { ThoughtsClient } from "@/components/thoughts/thoughts-client";

export const instant = false;

export default async function ThoughtsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <ThoughtsClient />
    </AppShell>
  );
}
