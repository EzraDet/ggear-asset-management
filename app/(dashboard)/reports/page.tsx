"use client";

import { useMemo, useState } from "react";
import { Download, Printer, FileSpreadsheet, RotateCcw } from "lucide-react";
import { EmptyState } from "@/components/feedback/EmptyState";

type ReportType = "summary" | "assignments" | "maintenance_disposal";

interface SummaryReportRow {
  branch: string;
  department: string;
  totalAssets: number;
  assigned: number;
  available: number;
  maintenance: number;
  pendingDisposal: number;
  estimatedValueUsd: number;
}

interface AssignmentAuditRow {
  recordId: string;
  assetId: string;
  assetDescription: string;
  employeeId: string;
  employeeName: string;
  branch: string;
  assignedDate: string;
  status: "Assigned" | "Returned";
}

interface MaintenanceDisposalRow {
  assetId: string;
  category: string;
  description: string;
  branch: string;
  condition: "Maintenance" | "Pending Disposal";
  lastUpdated: string;
  estimatedValueUsd: number;
}

const SUMMARY_ROWS: SummaryReportRow[] = [
  {
    branch: "Head Office",
    department: "Finance",
    totalAssets: 320,
    assigned: 285,
    available: 24,
    maintenance: 8,
    pendingDisposal: 3,
    estimatedValueUsd: 198400,
  },
  {
    branch: "Head Office",
    department: "IT",
    totalAssets: 490,
    assigned: 390,
    available: 76,
    maintenance: 17,
    pendingDisposal: 7,
    estimatedValueUsd: 342100,
  },
  {
    branch: "Chbar Ampov",
    department: "HR & Admin",
    totalAssets: 260,
    assigned: 185,
    available: 62,
    maintenance: 10,
    pendingDisposal: 3,
    estimatedValueUsd: 118500,
  },
  {
    branch: "Chbar Ampov",
    department: "IT",
    totalAssets: 180,
    assigned: 120,
    available: 48,
    maintenance: 10,
    pendingDisposal: 2,
    estimatedValueUsd: 96200,
  },
];

const ASSIGNMENT_ROWS: AssignmentAuditRow[] = [
  {
    recordId: "ASG-101",
    assetId: "GG-IT-0001",
    assetDescription: "Dell Latitude 5440",
    employeeId: "EMP-001",
    employeeName: "Employee A",
    branch: "Head Office",
    assignedDate: "2026-01-15",
    status: "Assigned",
  },
  {
    recordId: "ASG-102",
    assetId: "GG-IT-0002",
    assetDescription: "Dell 24-inch",
    employeeId: "EMP-001",
    employeeName: "Employee A",
    branch: "Head Office",
    assignedDate: "2026-01-15",
    status: "Assigned",
  },
  {
    recordId: "ASG-099",
    assetId: "GG-IT-0009",
    assetDescription: "HP ProBook 450 G9",
    employeeId: "EMP-002",
    employeeName: "Employee B",
    branch: "Chbar Ampov",
    assignedDate: "2025-05-10",
    status: "Returned",
  },
];

const MAINTENANCE_DISPOSAL_ROWS: MaintenanceDisposalRow[] = [
  {
    assetId: "GG-PRN-0004",
    category: "Printer",
    description: "HP LaserJet Pro",
    branch: "Chbar Ampov",
    condition: "Maintenance",
    lastUpdated: "2026-11-28",
    estimatedValueUsd: 420,
  },
  {
    assetId: "GG-IT-0003",
    category: "Desktop",
    description: "OptiPlex 3080 (Old)",
    branch: "Head Office",
    condition: "Pending Disposal",
    lastUpdated: "2026-12-04",
    estimatedValueUsd: 180,
  },
];

function escapeCsvCell(value: string | number) {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const csvLines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  const blob = new Blob(["\uFEFF" + csvLines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>("summary");
  const [branchFilter, setBranchFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");

  const filteredSummary = useMemo(() => {
    return SUMMARY_ROWS.filter((row) => {
      const matchBranch = branchFilter === "all" || row.branch === branchFilter;
      const matchDept =
        departmentFilter === "all" || row.department === departmentFilter;
      return matchBranch && matchDept;
    });
  }, [branchFilter, departmentFilter]);

  const filteredAssignments = useMemo(() => {
    return ASSIGNMENT_ROWS.filter(
      (row) => branchFilter === "all" || row.branch === branchFilter
    );
  }, [branchFilter]);

  const filteredMaintenanceDisposal = useMemo(() => {
    return MAINTENANCE_DISPOSAL_ROWS.filter(
      (row) => branchFilter === "all" || row.branch === branchFilter
    );
  }, [branchFilter]);

  const summaryTotals = useMemo(() => {
    return filteredSummary.reduce(
      (acc, row) => ({
        totalAssets: acc.totalAssets + row.totalAssets,
        assigned: acc.assigned + row.assigned,
        pendingDisposal: acc.pendingDisposal + row.pendingDisposal,
        estimatedValueUsd: acc.estimatedValueUsd + row.estimatedValueUsd,
      }),
      { totalAssets: 0, assigned: 0, pendingDisposal: 0, estimatedValueUsd: 0 }
    );
  }, [filteredSummary]);

  const handleExportCsv = () => {
    const today = new Date().toISOString().slice(0, 10);

    if (reportType === "summary") {
      downloadCsv(
        `ggear-asset-summary-${today}.csv`,
        [
          "Branch",
          "Department",
          "Total Assets",
          "Assigned",
          "Available",
          "Maintenance",
          "Pending Disposal",
          "Estimated Value (USD)",
        ],
        filteredSummary.map((r) => [
          r.branch,
          r.department,
          r.totalAssets,
          r.assigned,
          r.available,
          r.maintenance,
          r.pendingDisposal,
          r.estimatedValueUsd,
        ])
      );
      return;
    }

    if (reportType === "assignments") {
      downloadCsv(
        `ggear-assignments-audit-${today}.csv`,
        [
          "Record ID",
          "Asset ID",
          "Description",
          "Employee ID",
          "Employee Name",
          "Branch",
          "Assigned Date",
          "Status",
        ],
        filteredAssignments.map((r) => [
          r.recordId,
          r.assetId,
          r.assetDescription,
          r.employeeId,
          r.employeeName,
          r.branch,
          r.assignedDate,
          r.status,
        ])
      );
      return;
    }

    downloadCsv(
      `ggear-maintenance-disposal-${today}.csv`,
      [
        "Asset ID",
        "Category",
        "Description",
        "Branch",
        "Condition",
        "Last Updated",
        "Estimated Value (USD)",
      ],
      filteredMaintenanceDisposal.map((r) => [
        r.assetId,
        r.category,
        r.description,
        r.branch,
        r.condition,
        r.lastUpdated,
        r.estimatedValueUsd,
      ])
    );
  };

  const resetFilters = () => {
    setBranchFilter("all");
    setDepartmentFilter("all");
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Scoped Assets
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900">
            {summaryTotals.totalAssets.toLocaleString("en-US")}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Assigned Assets
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#167C5B]">
            {summaryTotals.assigned.toLocaleString("en-US")}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Pending Disposal
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#E61E5A]">
            {summaryTotals.pendingDisposal.toLocaleString("en-US")}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Estimated Value
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#335C9E]">
            ${summaryTotals.estimatedValueUsd.toLocaleString("en-US")}
          </div>
        </div>
      </div>

      {/* Controls & Report Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Asset Reports &amp; Exports
            </h2>
            <p className="text-sm text-slate-500">
              Generate audit tables and export CSV files for finance or IT
              review.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-lg bg-[#4272B8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#355F9C]"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            aria-label="Report type"
            value={reportType}
            onChange={(e) => setReportType(e.target.value as ReportType)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#4272B8] focus:outline-none"
          >
            <option value="summary">Asset Summary by Dept</option>
            <option value="assignments">Assignments Audit Log</option>
            <option value="maintenance_disposal">
              Maintenance &amp; Pending Disposal
            </option>
          </select>

          <select
            aria-label="Branch filter"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#4272B8] focus:outline-none"
          >
            <option value="all">All Branches</option>
            <option value="Head Office">Head Office</option>
            <option value="Chbar Ampov">Chbar Ampov</option>
          </select>

          <select
            aria-label="Department filter"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            disabled={reportType !== "summary"}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#4272B8] focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
          >
            <option value="all">All Departments</option>
            <option value="Finance">Finance</option>
            <option value="IT">IT</option>
            <option value="HR & Admin">HR &amp; Admin</option>
          </select>
        </div>

        {(branchFilter !== "all" || departmentFilter !== "all") && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#335C9E] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset filters</span>
            </button>
          </div>
        )}

        {/* Report Table */}
        <div className="mt-5">
          {reportType === "summary" &&
            (filteredSummary.length === 0 ? (
              <EmptyState
                icon={<FileSpreadsheet className="h-8 w-8" />}
                title="No summary records"
                description="Try clearing the branch or department filter."
                actionLabel="Reset filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                        <th className="px-4 py-3 font-semibold">Branch</th>
                        <th className="px-4 py-3 font-semibold">Department</th>
                        <th className="px-4 py-3 font-semibold">Total</th>
                        <th className="px-4 py-3 font-semibold">Assigned</th>
                        <th className="px-4 py-3 font-semibold">Available</th>
                        <th className="px-4 py-3 font-semibold">Maintenance</th>
                        <th className="px-4 py-3 font-semibold">Disposal</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Est. Value
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {filteredSummary.map((row) => (
                        <tr key={`${row.branch}-${row.department}`}>
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {row.branch}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {row.department}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            {row.totalAssets}
                          </td>
                          <td className="px-4 py-3 text-[#167C5B]">
                            {row.assigned}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {row.available}
                          </td>
                          <td className="px-4 py-3 text-amber-700">
                            {row.maintenance}
                          </td>
                          <td className="px-4 py-3 font-medium text-[#E61E5A]">
                            {row.pendingDisposal}
                          </td>
                          <td className="px-4 py-3 text-right font-medium text-slate-900">
                            ${row.estimatedValueUsd.toLocaleString("en-US")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

          {reportType === "assignments" &&
            (filteredAssignments.length === 0 ? (
              <EmptyState
                icon={<FileSpreadsheet className="h-8 w-8" />}
                title="No assignment audit rows"
                description="No assignment records match this branch."
                actionLabel="Reset filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                        <th className="px-4 py-3 font-semibold">Record ID</th>
                        <th className="px-4 py-3 font-semibold">Asset</th>
                        <th className="px-4 py-3 font-semibold">Employee</th>
                        <th className="px-4 py-3 font-semibold">Branch</th>
                        <th className="px-4 py-3 font-semibold">Assigned Date</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {filteredAssignments.map((row) => (
                        <tr key={row.recordId}>
                          <td className="px-4 py-3 font-mono text-xs text-slate-700">
                            {row.recordId}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {row.assetId} — {row.assetDescription}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {row.employeeId} ({row.employeeName})
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {row.branch}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {row.assignedDate}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {row.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

          {reportType === "maintenance_disposal" &&
            (filteredMaintenanceDisposal.length === 0 ? (
              <EmptyState
                icon={<FileSpreadsheet className="h-8 w-8" />}
                title="No maintenance or disposal items"
                description="No records found for this branch."
                actionLabel="Reset filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                        <th className="px-4 py-3 font-semibold">Asset ID</th>
                        <th className="px-4 py-3 font-semibold">Category</th>
                        <th className="px-4 py-3 font-semibold">Description</th>
                        <th className="px-4 py-3 font-semibold">Branch</th>
                        <th className="px-4 py-3 font-semibold">Condition</th>
                        <th className="px-4 py-3 font-semibold">Last Updated</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Est. Value
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {filteredMaintenanceDisposal.map((row) => (
                        <tr key={row.assetId}>
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            {row.assetId}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {row.category}
                          </td>
                          <td className="px-4 py-3 text-slate-800">
                            {row.description}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {row.branch}
                          </td>
                          <td
                            className={`px-4 py-3 font-semibold ${
                              row.condition === "Pending Disposal"
                                ? "text-[#E61E5A]"
                                : "text-amber-700"
                            }`}
                          >
                            {row.condition}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {row.lastUpdated}
                          </td>
                          <td className="px-4 py-3 text-right font-medium text-slate-900">
                            ${row.estimatedValueUsd.toLocaleString("en-US")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}