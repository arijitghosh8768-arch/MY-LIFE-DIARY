import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { SettingsClient } from "@/components/settings/settings-client";

export const instant = false;

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <SettingsClient
        initialName={user.name}
        initialEmail={user.email}
        initialAllowMultiple={user.settings?.allowMultipleEntries ?? false}
      />
    </AppShell>
  );
}
