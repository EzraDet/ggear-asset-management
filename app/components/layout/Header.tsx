"use client";

import { Menu } from "lucide-react";
import { AdminDropdown } from "@/components/layout/AdminDropdown";

interface HeaderProps {
  title?: string;
  subtitle?: string;
  onOpenMobileMenu?: () => void;
  adminName?: string;
  adminRoleLabel?: string;
  adminEmail?: string;
  onLogout?: () => Promise<void> | void;
}

export function Header({
  title = "GGEAR Fixed Asset Management System",
  subtitle = "Dashboard",
  onOpenMobileMenu,
  adminName = "Admin",
  adminRoleLabel = "System Administrator",
  adminEmail,
  onLogout,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex min-h-[88px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-start gap-3">
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation menu"
              className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl lg:text-[28px] lg:leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 text-base font-normal text-slate-500 sm:text-lg">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0">
          <AdminDropdown
            name={adminName}
            roleLabel={adminRoleLabel}
            email={adminEmail}
            onLogout={onLogout}
          />
        </div>
      </div>
    </header>
  );
}