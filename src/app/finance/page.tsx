import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { FinanceClient } from "@/components/finance/finance-client";

export const instant = false;

export default async function FinancePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <FinanceClient />
    </AppShell>
  );
}
