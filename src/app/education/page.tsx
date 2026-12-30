import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { EducationClient } from "@/components/education/education-client";

export const instant = false;

export default async function EducationPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <EducationClient />
    </AppShell>
  );
}
