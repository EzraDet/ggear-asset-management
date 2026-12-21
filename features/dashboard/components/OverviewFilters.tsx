"use client";

import { Building2, Network, ChevronDown } from "lucide-react";

export interface FilterOption {
  label: string;
  value: string;
}

export interface OverviewFiltersProps {
  branches: FilterOption[];
  departments: FilterOption[];
  selectedBranch: string;
  selectedDepartment: string;
  onBranchChange: (value: string) => void;
  onDepartmentChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

export function OverviewFilters({
  branches,
  departments,
  selectedBranch,
  selectedDepartment,
  onBranchChange,
  onDepartmentChange,
  disabled = false,
  className = "",
}: OverviewFiltersProps) {
  return (
    <div
      className={`flex flex-wrap items-center gap-2.5 sm:gap-3 ${className}`}
    >
      {/* Branch Filter */}
      <div className="relative min-w-[165px]">
        <Building2
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600"
          strokeWidth={1.75}
        />
        <select
          aria-label="Filter by branch"
          value={selectedBranch}
          disabled={disabled}
          onChange={(e) => onBranchChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 focus:border-[#4272B8] focus:outline-none focus:ring-2 focus:ring-[#4272B8]/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          <option value="all">All Branches</option>
          {branches.map((branch) => (
            <option key={branch.value} value={branch.value}>
              {branch.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
          strokeWidth={1.75}
        />
      </div>

      {/* Department Filter */}
      <div className="relative min-w-[180px]">
        <Network
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600"
          strokeWidth={1.75}
        />
        <select
          aria-label="Filter by department"
          value={selectedDepartment}
          disabled={disabled}
          onChange={(e) => onDepartmentChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 focus:border-[#4272B8] focus:outline-none focus:ring-2 focus:ring-[#4272B8]/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          <option value="all">All Departments</option>
          {departments.map((department) => (
            <option key={department.value} value={department.value}>
              {department.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
          strokeWidth={1.75}
        />
      </div>
    </div>
  );
}