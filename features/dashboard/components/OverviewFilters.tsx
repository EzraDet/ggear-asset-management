"use client";

import { RotateCcw, Search } from "lucide-react";

export interface FilterOption {
  label: string;
  value: string;
}

interface OverviewFiltersProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  branch?: string;
  onBranchChange?: (value: string) => void;
  branchOptions?: FilterOption[];
  category?: string;
  onCategoryChange?: (value: string) => void;
  categoryOptions?: FilterOption[];
  onReset?: () => void;
}

export function OverviewFilters({
  searchQuery = "",
  onSearchChange,
  branch = "all",
  onBranchChange,
  branchOptions = [{ label: "សាខាទាំងអស់", value: "all" }],
  category = "all",
  onCategoryChange,
  categoryOptions = [{ label: "ប្រភេទទាំងអស់", value: "all" }],
  onReset,
}: OverviewFiltersProps) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="ស្វែងរកតាមលេខកូដ ឈ្មោះ ឬបុគ្គលិក..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E61E5A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
          />
        </div>

        {/* Branch Filter */}
        <select
          value={branch}
          onChange={(e) => onBranchChange?.(e.target.value)}
          aria-label="Filter by branch"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E61E5A] focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
        >
          {branchOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {/* Category Filter */}
        <select
          value={category}
          onChange={(e) => onCategoryChange?.(e.target.value)}
          aria-label="Filter by category"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E61E5A] focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
        >
          {categoryOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          <RotateCcw className="h-4 w-4" />
          <span>កំណត់ឡើងវិញ</span>
        </button>
      )}
    </section>
  );
}