"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  actionHref,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center ${className}`}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        {icon ?? <Inbox className="h-6 w-6" />}
      </div>

      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>

      {description && (
        <p className="mt-1 max-w-md text-xs text-slate-500">{description}</p>
      )}

      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#E61E5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#CF184E]"
        >
          {actionLabel}
        </Link>
      ) : (
        actionLabel &&
        onAction && (
          <button
            type="button"
            onClick={onAction}
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#E61E5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#CF184E]"
          >
            {actionLabel}
          </button>
        )
      )}
    </div>
  );
}