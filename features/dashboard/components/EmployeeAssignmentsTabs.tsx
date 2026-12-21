"use client";

import { useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { TableSkeleton } from "@/components/feedback/TableSkeleton";

export type AssignmentTabKey = "current" | "history";

export type AssignmentStatus =
  | "assigned"
  | "returned"
  | "maintenance"
  | "pending_disposal";

export interface EmployeeAssignmentItem {
  assetId: string;
  category: string;
  description: string;
  status: AssignmentStatus;
}

interface EmployeeAssignmentsTabsProps {
  currentAssignments: EmployeeAssignmentItem[];
  assignmentHistory: EmployeeAssignmentItem[];
  activeTab?: AssignmentTabKey;
  onTabChange?: (tab: AssignmentTabKey) => void;
  isLoading?: boolean;
  className?: string;
}

function getStatusClass(status: string) {
  const normalized = status.toLowerCase();
  if (normalized === "assigned") return "text-[#167C5B]";
  if (normalized === "returned") return "text-slate-600";
  if (normalized === "maintenance") return "text-amber-600";
  if (normalized === "pending disposal" || normalized === "pending_disposal")
    return "text-[#E61E5A]";
  return "text-slate-700";
}

export function EmployeeAssignmentsTabs({
  currentAssignments,
  assignmentHistory,
  activeTab,
  onTabChange,
  isLoading = false,
  className = "",
}: EmployeeAssignmentsTabsProps) {
  const [internalTab, setInternalTab] = useState<AssignmentTabKey>("current");
  const currentTab = activeTab ?? internalTab;

  const handleTabClick = (tab: AssignmentTabKey) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setInternalTab(tab);
    }
  };

  const rows = currentTab === "current" ? currentAssignments : assignmentHistory;

  return (
    <section className={`space-y-4 ${className}`}>
      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Employee assignment views"
        className="flex items-center gap-6 border-b border-slate-200"
      >
        <button
          type="button"
          role="tab"
          aria-selected={currentTab === "current"}
          onClick={() => handleTabClick("current")}
          className={`relative pb-2.5 text-sm font-semibold transition-colors ${
            currentTab === "current"
              ? "text-[#335C9E]"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Current Assignments
          {currentTab === "current" && (
            <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#335C9E]" />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={currentTab === "history"}
          onClick={() => handleTabClick("history")}
          className={`relative pb-2.5 text-sm font-semibold transition-colors ${
            currentTab === "history"
              ? "text-[#335C9E]"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Assignment History
          {currentTab === "history" && (
            <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#335C9E]" />
          )}
        </button>
      </div>

      {/* Table Content */}
      {isLoading ? (
        <TableSkeleton columns={4} rows={5} />
      ) : rows.length === 0 ? (
        <EmptyState
          title={
            currentTab === "current"
              ? "No current assignments"
              : "No assignment history"
          }
          description={
            currentTab === "current"
              ? "This employee currently has no assigned assets."
              : "This employee does not have any previous assignment records."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-300 bg-white text-slate-900">
                  <th className="border-r border-slate-300 px-4 py-3 font-semibold">
                    Asset ID
                  </th>
                  <th className="border-r border-slate-300 px-4 py-3 font-semibold">
                    Category
                  </th>
                  <th className="border-r border-slate-300 px-4 py-3 font-semibold">
                    Asset Description
                  </th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rows.map((item) => (
                  <tr
                    key={`${currentTab}-${item.assetId}`}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="border-r border-slate-300 px-4 py-3 font-medium text-slate-900">
                      {item.assetId}
                    </td>
                    <td className="border-r border-slate-300 px-4 py-3 text-slate-800">
                      {item.category}
                    </td>
                    <td className="border-r border-slate-300 px-4 py-3 text-slate-800">
                      {item.description}
                    </td>
                    <td
                      className={`px-4 py-3 font-medium ${getStatusClass(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}