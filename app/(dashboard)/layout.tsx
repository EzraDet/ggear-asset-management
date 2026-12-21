export const instant = false;

import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const currentUser = {
    name: "Admin",
    email: "admin@ggear.com.kh",
    roleLabel: "System Administrator",
  };

  return (
    <DashboardShell
      headerTitle="GGEAR Fixed Asset Management System"
      headerSubtitle="Dashboard"
      adminName={currentUser.name}
      adminEmail={currentUser.email}
    >
      {children}
    </DashboardShell>
  );
}