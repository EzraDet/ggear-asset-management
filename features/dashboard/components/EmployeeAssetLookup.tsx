"use client";

import { Search, User, X } from "lucide-react";

export interface EmployeeProfile {
  employeeId: string;
  name: string;
  jobTitle: string;
  location: string;
  contact: string;
  currentAssignedCount: number;
}

interface EmployeeAssetLookupProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  employee: EmployeeProfile | null;
  isLoading?: boolean;
  className?: string;
}

export function EmployeeAssetLookup({
  searchQuery,
  onSearchChange,
  employee,
  isLoading = false,
  className = "",
}: EmployeeAssetLookupProps) {
  return (
    <section className={`space-y-4 ${className}`}>
      {/* Header & Search Input */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h2 className="text-lg font-bold text-slate-900">
          Employee Asset Dashboard
        </h2>

        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={2}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by Employee ID or Name"
            aria-label="Search by Employee ID or Name"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#4272B8] focus:outline-none focus:ring-2 focus:ring-[#4272B8]/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Employee Summary Card */}
      {isLoading ? (
        <div className="flex animate-pulse flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:flex-row lg:items-center">
          <div className="h-14 w-14 shrink-0 rounded-full bg-slate-200" />
          <div className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="space-y-2">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-3 w-16 rounded bg-slate-100" />
              </div>
            ))}
          </div>
          <div className="h-16 w-full rounded-lg bg-slate-200 lg:w-32" />
        </div>
      ) : employee ? (
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:flex-row lg:items-center">
          {/* Avatar */}
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-slate-400 bg-white text-slate-600">
            <User className="h-7 w-7" strokeWidth={1.75} />
          </div>

          {/* Info Grid with vertical dividers on desktop */}
          <div className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-3 lg:flex lg:items-center lg:gap-0 lg:divide-x lg:divide-slate-300">
            <div className="lg:pr-5">
              <div className="text-sm font-semibold text-slate-900">
                {employee.employeeId}
              </div>
              <div className="text-xs text-slate-500">Employee ID</div>
            </div>

            <div className="lg:px-5">
              <div className="text-sm font-semibold text-slate-900">
                {employee.name}
              </div>
              <div className="text-xs text-slate-500">Name</div>
            </div>

            <div className="lg:px-5">
              <div className="text-sm font-semibold text-slate-900">
                {employee.jobTitle}
              </div>
              <div className="text-xs text-slate-500">Job Title</div>
            </div>

            <div className="lg:px-5">
              <div className="text-sm font-semibold text-slate-900">
                {employee.location}
              </div>
              <div className="text-xs text-slate-500">Location</div>
            </div>

            <div className="col-span-2 sm:col-span-2 lg:pl-5">
              <div className="text-sm font-semibold text-slate-900">
                {employee.contact}
              </div>
              <div className="text-xs text-slate-500">Contact</div>
            </div>
          </div>

          {/* Current Assigned Highlight Badge */}
          <div className="flex shrink-0 flex-col items-center justify-center rounded-lg bg-[#E6F4EE] px-5 py-3 text-center lg:min-w-[132px]">
            <span className="text-2xl font-bold leading-none text-[#167C5B]">
              {employee.currentAssignedCount}
            </span>
            <span className="mt-1 text-xs font-medium text-[#167C5B]">
              Current Assigned
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500">
          No employee found matching &ldquo;{searchQuery}&rdquo;.
        </div>
      )}
    </section>
  );
}