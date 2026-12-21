"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, Settings, ShieldCheck } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";

export interface AdminDropdownProps {
  name?: string;
  roleLabel?: string;
  email?: string;
  onLogout?: () => Promise<void> | void;
}

export function AdminDropdown({
  name = "Admin",
  roleLabel = "System Administrator",
  email,
  onLogout,
}: AdminDropdownProps) {
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "AD";

  const handleCustomLogout = async () => {
    if (!onLogout) return;
    setLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setLoggingOut(false);
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:bg-slate-50"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E61E5A]/10 text-xs font-bold text-[#E61E5A]">
          {initials}
        </span>
        <span className="hidden min-w-0 sm:block">
          <span className="block max-w-[140px] truncate text-xs font-semibold text-slate-800">
            {name}
          </span>
          <span className="block max-w-[160px] truncate text-[11px] text-slate-500">
            {roleLabel}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
        >
          <div className="border-b border-slate-100 px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-xs font-semibold text-slate-900">
                {name}
              </p>
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#E61E5A]" />
            </div>
            <p className="truncate text-[11px] text-slate-500">{roleLabel}</p>
            {email && (
              <p className="mt-0.5 truncate text-[11px] text-slate-400">
                {email}
              </p>
            )}
          </div>

          <div className="py-1">
            <Link
              href="/setting"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Settings className="h-4 w-4 text-slate-400" />
              <span>ការកំណត់ប្រព័ន្ធ (Settings)</span>
            </Link>
          </div>

          <div className="border-t border-slate-100 pt-1">
            {onLogout ? (
              <button
                type="button"
                role="menuitem"
                disabled={loggingOut}
                onClick={handleCustomLogout}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#E61E5A] transition-colors hover:bg-rose-50 disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" />
                <span>{loggingOut ? "កំពុងចាកចេញ..." : "ចាកចេញ (Logout)"}</span>
              </button>
            ) : (
              <div className="px-1 py-0.5">
                <LogoutButton />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}