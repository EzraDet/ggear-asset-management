"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, User, Settings, ShieldCheck, LogOut } from "lucide-react";

interface AdminDropdownProps {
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
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    setOpen(false);
    if (onLogout) {
      await onLogout();
    } else {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 text-slate-900 transition-colors hover:bg-slate-100"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E61E5A] bg-white text-[#E61E5A]">
          <User className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <span className="text-lg font-medium tracking-tight">{name}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-600 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-60 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg"
        >
          <div className="border-b border-slate-100 px-4 py-2.5">
            <div className="text-sm font-semibold text-slate-900">{name}</div>
            <div className="text-xs text-slate-500">{email || roleLabel}</div>
          </div>

          <div className="py-1">
            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              <Settings className="h-4 w-4 text-slate-500" />
              <span>System Settings</span>
            </Link>
            <div className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-500">
              <ShieldCheck className="h-4 w-4 text-slate-400" />
              <span>Role: {roleLabel}</span>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-medium text-[#E61E5A] hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}