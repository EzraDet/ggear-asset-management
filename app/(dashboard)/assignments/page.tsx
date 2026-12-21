"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  UserPlus,
  Search,
  RotateCcw,
  CheckCircle2,
  History,
} from "lucide-react";
import { EmptyState } from "@/components/feedback/EmptyState";

export type AssignmentStatus = "Assigned" | "Returned";

export interface AssignmentRecord {
  id: string;
  assetId: string;
  category: string;
  description: string;
  employeeId: string;
  employeeName: string;
  branch: string;
  assignedDate: string;
  returnedDate?: string;
  status: AssignmentStatus;
  note?: string;
}

interface AvailableAssetOption {
  assetId: string;
  category: string;
  description: string;
  branch: string;
}

interface EmployeeOption {
  employeeId: string;
  name: string;
  department: string;
  branch: string;
}

const INITIAL_AVAILABLE_ASSETS: AvailableAssetOption[] = [
  {
    assetId: "GG-IT-0015",
    category: "Laptop",
    description: "Lenovo ThinkPad T14",
    branch: "Chbar Ampov",
  },
  {
    assetId: "GG-MOB-0018",
    category: "Mobile Phone",
    description: "iPhone 15",
    branch: "Head Office",
  },
  {
    assetId: "GG-MON-0007",
    category: "Monitor",
    description: "LG 27-inch IPS",
    branch: "Head Office",
  },
];

const EMPLOYEE_OPTIONS: EmployeeOption[] = [
  {
    employeeId: "EMP-001",
    name: "Employee A",
    department: "Finance",
    branch: "Head Office",
  },
  {
    employeeId: "EMP-002",
    name: "Employee B",
    department: "IT",
    branch: "Chbar Ampov",
  },
  {
    employeeId: "EMP-003",
    name: "Employee C",
    department: "HR & Admin",
    branch: "Head Office",
  },
];

const INITIAL_ASSIGNMENTS: AssignmentRecord[] = [
  {
    id: "ASG-101",
    assetId: "GG-IT-0001",
    category: "Laptop",
    description: "Dell Latitude 5440",
    employeeId: "EMP-001",
    employeeName: "Employee A",
    branch: "Head Office",
    assignedDate: "2026-01-15",
    status: "Assigned",
    note: "Primary work laptop",
  },
  {
    id: "ASG-102",
    assetId: "GG-IT-0002",
    category: "Monitor",
    description: "Dell 24-inch",
    employeeId: "EMP-001",
    employeeName: "Employee A",
    branch: "Head Office",
    assignedDate: "2026-01-15",
    status: "Assigned",
  },
  {
    id: "ASG-103",
    assetId: "GG-MOB-0001",
    category: "Mobile Phone",
    description: "Samsung Galaxy",
    employeeId: "EMP-001",
    employeeName: "Employee A",
    branch: "Head Office",
    assignedDate: "2026-02-01",
    status: "Assigned",
  },
  {
    id: "ASG-099",
    assetId: "GG-IT-0009",
    category: "Laptop",
    description: "HP ProBook 450 G9",
    employeeId: "EMP-002",
    employeeName: "Employee B",
    branch: "Chbar Ampov",
    assignedDate: "2025-05-10",
    returnedDate: "2026-01-10",
    status: "Returned",
    note: "Upgraded to newer model",
  },
];

export default function AssignmentsPage() {
  const [assignments, setAssignments] =
    useState<AssignmentRecord[]>(INITIAL_ASSIGNMENTS);
  const [availableAssets, setAvailableAssets] = useState<
    AvailableAssetOption[]
  >(INITIAL_AVAILABLE_ASSETS);

  const [selectedAssetId, setSelectedAssetId] = useState(
    INITIAL_AVAILABLE_ASSETS[0]?.assetId ?? ""
  );
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(
    EMPLOYEE_OPTIONS[0]?.employeeId ?? ""
  );
  const [note, setNote] = useState("");
  const [formFeedback, setFormFeedback] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AssignmentStatus>(
    "all"
  );

  const activeCount = useMemo(
    () => assignments.filter((a) => a.status === "Assigned").length,
    [assignments]
  );

  const returnedCount = useMemo(
    () => assignments.filter((a) => a.status === "Returned").length,
    [assignments]
  );

  const filteredAssignments = useMemo(() => {
    const q = search.trim().toLowerCase();

    return assignments.filter((record) => {
      const matchStatus =
        statusFilter === "all" || record.status === statusFilter;
      const matchSearch =
        !q ||
        record.assetId.toLowerCase().includes(q) ||
        record.description.toLowerCase().includes(q) ||
        record.employeeId.toLowerCase().includes(q) ||
        record.employeeName.toLowerCase().includes(q);

      return matchStatus && matchSearch;
    });
  }, [assignments, search, statusFilter]);

  const handleAssignSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormFeedback(null);

    const asset = availableAssets.find((a) => a.assetId === selectedAssetId);
    const employee = EMPLOYEE_OPTIONS.find(
      (emp) => emp.employeeId === selectedEmployeeId
    );

    if (!asset || !employee) return;

    const today = new Date().toISOString().slice(0, 10);
    const newRecord: AssignmentRecord = {
      id: `ASG-${Date.now().toString().slice(-4)}`,
      assetId: asset.assetId,
      category: asset.category,
      description: asset.description,
      employeeId: employee.employeeId,
      employeeName: employee.name,
      branch: asset.branch,
      assignedDate: today,
      status: "Assigned",
      note: note.trim() || undefined,
    };

    setAssignments((prev) => [newRecord, ...prev]);
    const remaining = availableAssets.filter(
      (a) => a.assetId !== asset.assetId
    );
    setAvailableAssets(remaining);
    setSelectedAssetId(remaining[0]?.assetId ?? "");
    setNote("");
    setFormFeedback(
      `Assigned ${asset.assetId} to ${employee.employeeId} (${employee.name}).`
    );
  };

  const handleReturnAsset = (assignmentId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    let returnedAsset: AvailableAssetOption | null = null;

    setAssignments((prev) =>
      prev.map((item) => {
        if (item.id !== assignmentId) return item;
        returnedAsset = {
          assetId: item.assetId,
          category: item.category,
          description: item.description,
          branch: item.branch,
        };
        return {
          ...item,
          status: "Returned",
          returnedDate: today,
        };
      })
    );

    if (returnedAsset) {
      const assetToRestore = returnedAsset as AvailableAssetOption;
      setAvailableAssets((prev) => {
        if (prev.some((a) => a.assetId === assetToRestore.assetId)) {
          return prev;
        }
        return [assetToRestore, ...prev];
      });
      if (!selectedAssetId) {
        setSelectedAssetId(assetToRestore.assetId);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Active Assignments
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#167C5B]">
            {activeCount}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Returned Assets
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900">
            {returnedCount}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Available to Assign
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#335C9E]">
            {availableAssets.length}
          </div>
        </div>
      </div>

      {/* Assign Asset Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Assign Fixed Asset
            </h2>
            <p className="text-sm text-slate-500">
              Hand over an available asset to an employee and log the record.
            </p>
          </div>
          <Link
            href="/assignments/history"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#335C9E] hover:underline"
          >
            <History className="h-4 w-4" />
            <span>Full History</span>
          </Link>
        </div>

        <form
          onSubmit={handleAssignSubmit}
          className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4"
        >
          <select
            aria-label="Select available asset"
            value={selectedAssetId}
            onChange={(e) => setSelectedAssetId(e.target.value)}
            disabled={availableAssets.length === 0}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#4272B8] focus:outline-none disabled:bg-slate-100"
          >
            {availableAssets.length === 0 ? (
              <option value="">No available assets</option>
            ) : (
              availableAssets.map((asset) => (
                <option key={asset.assetId} value={asset.assetId}>
                  {asset.assetId} — {asset.description}
                </option>
              ))
            )}
          </select>

          <select
            aria-label="Select employee"
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#4272B8] focus:outline-none"
          >
            {EMPLOYEE_OPTIONS.map((emp) => (
              <option key={emp.employeeId} value={emp.employeeId}>
                {emp.employeeId} — {emp.name} ({emp.department})
              </option>
            ))}
          </select>

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note (e.g. Charger included)"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4272B8] focus:outline-none"
          />

          <button
            type="submit"
            disabled={availableAssets.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4272B8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#355F9C] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            <span>Assign Asset</span>
          </button>
        </form>

        {formFeedback && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#E6F4EE] px-3.5 py-2 text-xs font-medium text-[#167C5B]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{formFeedback}</span>
          </div>
        )}
      </section>

      {/* Assignments Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-bold text-slate-900">
            Assignment Records
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search asset or employee..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4272B8] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter assignment status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | AssignmentStatus)
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#4272B8] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="Assigned">Assigned</option>
              <option value="Returned">Returned</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          {filteredAssignments.length === 0 ? (
            <EmptyState
              title="No assignment records found"
              description="Try adjusting your search or status filter."
              actionLabel="Reset filters"
              onAction={() => {
                setSearch("");
                setStatusFilter("all");
              }}
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                      <th className="px-4 py-3 font-semibold">Asset</th>
                      <th className="px-4 py-3 font-semibold">Employee</th>
                      <th className="px-4 py-3 font-semibold">Branch</th>
                      <th className="px-4 py-3 font-semibold">Assigned Date</th>
                      <th className="px-4 py-3 font-semibold">Returned Date</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {filteredAssignments.map((item) => (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">
                            {item.assetId}
                          </div>
                          <div className="text-xs text-slate-500">
                            {item.category} · {item.description}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">
                            {item.employeeName}
                          </div>
                          <div className="text-xs text-slate-500">
                            {item.employeeId}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {item.branch}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {item.assignedDate}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.returnedDate ?? "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                              item.status === "Assigned"
                                ? "bg-[#E6F4EE] text-[#167C5B]"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {item.status === "Assigned" ? (
                            <button
                              type="button"
                              onClick={() => handleReturnAsset(item.id)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Return</span>
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Completed
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}