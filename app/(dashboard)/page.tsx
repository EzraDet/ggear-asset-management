"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import {
  OverviewFilters,
  type FilterOption,
} from "@/features/dashboard/components/OverviewFilters";
import {
  AssetOverviewCards,
  type AssetOverviewStats,
  type AssetOverviewStatus,
} from "@/features/dashboard/components/AssetOverviewCards";
import {
  EmployeeAssetLookup,
  type EmployeeProfile,
} from "@/features/dashboard/components/EmployeeAssetLookup";
import {
  EmployeeAssignmentsTabs,
  type EmployeeAssignmentItem,
} from "@/features/dashboard/components/EmployeeAssignmentsTabs";

interface EmployeeRecord extends EmployeeProfile {
  id?: number;
  branch: string;
  department: string;
  currentAssignedCount: number;
  currentAssignments: EmployeeAssignmentItem[];
  assignmentHistory: EmployeeAssignmentItem[];
}

const BRANCH_OPTIONS: FilterOption[] = [
  { label: "All Branches", value: "all" },
  { label: "Head Office", value: "head-office" },
  { label: "Chbar Ampov", value: "chbar-ampov" },
];

const DEPARTMENT_OPTIONS: FilterOption[] = [
  { label: "All Departments", value: "all" },
  { label: "Finance", value: "finance" },
  { label: "IT", value: "it" },
  { label: "HR & Admin", value: "hr-admin" },
];

const EMPTY_STATS: AssetOverviewStats = {
  totalAssets: 0,
  assigned: 0,
  available: 0,
  maintenance: 0,
  pendingDisposal: 0,
};

function DashboardContent() {
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [selectedStatus, setSelectedStatus] =
    useState<AssetOverviewStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [overviewStats, setOverviewStats] =
    useState<AssetOverviewStats>(EMPTY_STATS);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedBranch !== "all") params.set("branch", selectedBranch);
    if (selectedDepartment !== "all")
      params.set("department", selectedDepartment);

    fetch(`/api/dashboard/stats?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          setOverviewStats({
            totalAssets: Number(data.totalAssets ?? 0),
            assigned: Number(data.assigned ?? 0),
            available: Number(data.available ?? 0),
            maintenance: Number(data.maintenance ?? 0),
            pendingDisposal: Number(data.pendingDisposal ?? 0),
          });
        }
      })
      .catch((err) => console.error("Failed to load stats:", err));
  }, [selectedBranch, selectedDepartment]);

  useEffect(() => {
    let active = true;
    setLoadingEmployees(true);

    const params = new URLSearchParams();
    if (selectedBranch !== "all") params.set("branch", selectedBranch);
    if (selectedDepartment !== "all")
      params.set("department", selectedDepartment);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    fetch(`/api/dashboard/employees?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.employees)) {
          setEmployees(data.employees);
        }
      })
      .catch((err) => console.error("Failed to load employees:", err))
      .finally(() => {
        if (active) setLoadingEmployees(false);
      });

    return () => {
      active = false;
    };
  }, [selectedBranch, selectedDepartment, searchQuery]);

  const matchedEmployee = useMemo<EmployeeRecord | null>(() => {
    return employees[0] ?? null;
  }, [employees]);

  const filteredCurrentAssignments = useMemo(() => {
    if (!matchedEmployee) return [];
    if (selectedStatus === "all") return matchedEmployee.currentAssignments;

    return matchedEmployee.currentAssignments.filter((item) => {
      const status = item.status.toLowerCase().replace(/\s+/g, "_");
      return status === selectedStatus;
    });
  }, [matchedEmployee, selectedStatus]);

  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-bold text-slate-900">
            Company Asset Overview
          </h2>

          <OverviewFilters
            branches={BRANCH_OPTIONS}
            departments={DEPARTMENT_OPTIONS}
            selectedBranch={selectedBranch}
            selectedDepartment={selectedDepartment}
            onBranchChange={setSelectedBranch}
            onDepartmentChange={setSelectedDepartment}
          />
        </div>

        <AssetOverviewCards
          stats={overviewStats}
          selectedStatus={selectedStatus}
          onSelectStatus={(status) =>
            setSelectedStatus((prev) => (prev === status ? "all" : status))
          }
        />
      </section>

      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <EmployeeAssetLookup
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          employee={matchedEmployee}
        />

        {loadingEmployees ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Loading employee assignments...
          </div>
        ) : matchedEmployee ? (
          <EmployeeAssignmentsTabs
            currentAssignments={filteredCurrentAssignments}
            assignmentHistory={matchedEmployee.assignmentHistory}
          />
        ) : (
          <div className="py-8 text-center text-sm text-slate-500">
            No employee found for the current filter.
          </div>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-32 w-full animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-64 w-full animate-pulse rounded-2xl bg-slate-100" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}