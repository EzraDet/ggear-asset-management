"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Database,
  UserCheck,
  BarChart3,
  LogOut,
  X,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefixes?: string[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Asset Register",
    href: "/assets",
    icon: Database,
    matchPrefixes: ["/assets"],
  },
  {
    label: "Assignments",
    href: "/assignments",
    icon: UserCheck,
    matchPrefixes: ["/assignments"],
  },
  {
    label: "Reports",
    href: "/reports",
    icon: BarChart3,
    matchPrefixes: ["/reports"],
  },
];

interface SidebarProps {
  onLogout?: () => Promise<void> | void;
  logoSrc?: string;
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({
  onLogout,
  logoSrc = "/images/ggear-logo.png",
  mobileOpen = false,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (item: NavItem) => {
    if (item.href === "/") return pathname === "/";
    if (pathname === item.href) return true;
    return (
      item.matchPrefixes?.some((prefix) => pathname.startsWith(prefix)) ?? false
    );
  };

  const handleLogout = async () => {
    if (onLogout) {
      await onLogout();
    } else {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    }
    onClose?.();
    router.push("/login");
    router.refresh();
  };

  const content = (
    <aside className="flex h-full w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-white">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-6 py-6">
          <div className="flex items-center gap-3">
            <img
              src={logoSrc}
              alt="GGEAR GROUP"
              className="h-10 w-auto object-contain"
            />
            <div className="leading-tight">
              <div className="text-base font-bold tracking-wide text-slate-700">
                GGEAR
              </div>
              <div className="text-[11px] font-medium tracking-wider text-slate-500">
                GROUP
              </div>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="mt-2 space-y-1 px-3" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-slate-100 font-semibold text-[#335C9E]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    active ? "text-[#335C9E]" : "text-slate-500"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Logout Action */}
      <div className="p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#4272B8] px-4 py-3 text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[#355F9C] active:bg-[#2C5084]"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop */}
      <div className="hidden h-screen lg:block">{content}</div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}