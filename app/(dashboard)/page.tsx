"use client";

import { useMemo, useState } from "react";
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
  branch: string;
  department: string;
  currentAssignments: EmployeeAssignmentItem[];
  assignmentHistory: EmployeeAssignmentItem[];
}

const BRANCH_OPTIONS: FilterOption[] = [
  { label: "Head Office", value: "head-office" },
  { label: "Chbar Ampov", value: "chbar-ampov" },
];

const DEPARTMENT_OPTIONS: FilterOption[] = [
  { label: "Finance", value: "finance" },
  { label: "IT", value: "it" },
  { label: "HR & Admin", value: "hr-admin" },
];

const MOCK_EMPLOYEES: EmployeeRecord[] = [
  {
    employeeId: "EMP-001",
    name: "Employee A",
    jobTitle: "Finance Officer",
    location: "Head Office",
    contact: "Company Phone: 012 xxx xxx",
    branch: "head-office",
    department: "finance",
    currentAssignedCount: 5,
    currentAssignments: [
      {
        assetId: "GG-IT-0001",
        category: "Laptop",
        description: "Dell Latitude 5440",
        status: "Assigned",
      },
      {
        assetId: "GG-IT-0002",
        category: "Monitor",
        description: "Dell 24-inch",
        status: "Assigned",
      },
      {
        assetId: "GG-MOB-0001",
        category: "Mobile Phone",
        description: "Samsung Galaxy",
        status: "Assigned",
      },
      {
        assetId: "GG-ACC-0001",
        category: "Headset",
        description: "Jabra Headset",
        status: "Assigned",
      },
      {
        assetId: "GG-FUR-0001",
        category: "Furniture",
        description: "Office Chair",
        status: "Assigned",
      },
    ],
    assignmentHistory: [
      {
        assetId: "GG-IT-0009",
        category: "Laptop",
        description: "HP ProBook 450 G9",
        status: "Returned",
      },
    ],
  },
  {
    employeeId: "EMP-002",
    name: "Employee B",
    jobTitle: "IT Support",
    location: "Chbar Ampov",
    contact: "Company Phone: 017 xxx xxx",
    branch: "chbar-ampov",
    department: "it",
    currentAssignedCount: 2,
    currentAssignments: [
      {
        assetId: "GG-IT-0014",
        category: "Laptop",
        description: "Lenovo ThinkPad T14",
        status: "Assigned",
      },
      {
        assetId: "GG-MOB-0012",
        category: "Mobile Phone",
        description: "Samsung Galaxy A55",
        status: "Assigned",
      },
    ],
    assignmentHistory: [],
  },
];

const BASE_STATS: AssetOverviewStats = {
  totalAssets: 1250,
  assigned: 980,
  available: 210,
  maintenance: 45,
  pendingDisposal: 15,
};

export default function DashboardPage() {
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [selectedStatus, setSelectedStatus] =
    useState<AssetOverviewStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // អាចប្តូរទៅ fetch ពី API ពិតតាម selectedBranch / selectedDepartment
  const overviewStats = useMemo<AssetOverviewStats>(() => {
    if (selectedBranch === "all" && selectedDepartment === "all") {
      return BASE_STATS;
    }

    const factor =
      selectedBranch !== "all" && selectedDepartment !== "all" ? 0.2 : 0.4;

    return {
      totalAssets: Math.round(BASE_STATS.totalAssets * factor),
      assigned: Math.round(BASE_STATS.assigned * factor),
      available: Math.round(BASE_STATS.available * factor),
      maintenance: Math.round(BASE_STATS.maintenance * factor),
      pendingDisposal: Math.max(
        1,
        Math.round(BASE_STATS.pendingDisposal * factor)
      ),
    };
  }, [selectedBranch, selectedDepartment]);

  const matchedEmployee = useMemo<EmployeeRecord | null>(() => {
    const q = searchQuery.trim().toLowerCase();

    const filteredByScope = MOCK_EMPLOYEES.filter((emp) => {
      const matchBranch =
        selectedBranch === "all" || emp.branch === selectedBranch;
      const matchDept =
        selectedDepartment === "all" || emp.department === selectedDepartment;
      return matchBranch && matchDept;
    });

    const pool = filteredByScope.length > 0 ? filteredByScope : MOCK_EMPLOYEES;

    if (!q) {
      return pool[0] ?? MOCK_EMPLOYEES[0] ?? null;
    }

    return (
      MOCK_EMPLOYEES.find(
        (emp) =>
          emp.employeeId.toLowerCase().includes(q) ||
          emp.name.toLowerCase().includes(q) ||
          emp.jobTitle.toLowerCase().includes(q)
      ) ?? null
    );
  }, [searchQuery, selectedBranch, selectedDepartment]);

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
      {/* Company Asset Overview Section */}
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

      {/* Employee Asset Dashboard Section */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <EmployeeAssetLookup
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          employee={matchedEmployee}
        />

        {matchedEmployee && (
          <EmployeeAssignmentsTabs
            currentAssignments={filteredCurrentAssignments}
            assignmentHistory={matchedEmployee.assignmentHistory}
          />
        )}
      </section>
    </div>
  );
}