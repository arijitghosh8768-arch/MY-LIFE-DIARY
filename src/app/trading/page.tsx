import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { TradingClient } from "@/components/trading/trading-client";

export const instant = false;

export default async function TradingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <TradingClient />
    </AppShell>
  );
}
