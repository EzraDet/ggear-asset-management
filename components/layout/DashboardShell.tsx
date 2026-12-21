"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { ActiveNav } from "@/components/layout/ActiveNav";

interface DashboardShellProps {
  children: ReactNode;
  userEmail?: string | null;
  userRole?: string | null;
  headerTitle?: string;
  headerSubtitle?: string;
  adminName?: string;
  adminEmail?: string;
}

export function DashboardShell({
  children,
  userEmail,
  userRole = "Admin Session",
  headerTitle,
  headerSubtitle,
  adminName,
  adminEmail,
}: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const resolvedEmail = adminEmail ?? userEmail ?? null;
  const resolvedTitle = headerTitle ?? "GGEAR Fixed Asset Management System";

  const renderSidebarContent = () => (
    <>
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <Link href="/" className="flex items-center gap-3">
          <img
            src="/images/ggear-logo.png"
            alt="GGEAR Logo"
            className="h-9 w-9 object-contain"
          />
          <div className="leading-tight">
            <p className="text-sm font-bold text-slate-900">GGEAR Group</p>
            <p className="text-xs text-slate-500">Fixed Assets</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <Suspense
        fallback={
          <div className="flex-1 space-y-2 p-3">
            <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
          </div>
        }
      >
        <ActiveNav />
      </Suspense>

      <div className="border-t border-slate-200 p-3">
        <LogoutButton />
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-4 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-slate-800 sm:text-base">
                {resolvedTitle}
              </h1>
              {headerSubtitle && (
                <p className="truncate text-xs text-slate-500">
                  {headerSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {(adminName || resolvedEmail) && (
              <div
                className="hidden text-right sm:block"
                title={resolvedEmail ?? adminName}
              >
                {adminName && (
                  <p className="max-w-[180px] truncate text-xs font-medium text-slate-700">
                    {adminName}
                  </p>
                )}
                {resolvedEmail && (
                  <p className="max-w-[220px] truncate text-[11px] text-slate-500">
                    {resolvedEmail}
                  </p>
                )}
              </div>
            )}
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {userRole}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}