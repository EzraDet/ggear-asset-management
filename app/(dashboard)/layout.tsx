export const instant = false;

import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { getSessionUser } from "@/lib/auth/session";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <DashboardShell
      headerTitle="GGEAR Fixed Asset Management System"
      headerSubtitle="Dashboard"
      adminName={user.name}
      adminEmail={user.email}
    >
      {children}
    </DashboardShell>
  );
}