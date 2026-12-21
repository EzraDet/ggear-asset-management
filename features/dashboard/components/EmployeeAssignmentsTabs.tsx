"use client";

import { useMemo, useState } from "react";
import { Laptop, Calendar, MapPin, CheckCircle2, Clock } from "lucide-react";

export type AssignmentStatus = "active" | "pending_return" | "returned";

export interface EmployeeAssignmentItem {
  id: string;
  assetCode: string;
  assetName: string;
  category: string;
  serialNumber?: string;
  assignedDate: string;
  branch?: string;
  status: AssignmentStatus;
}

interface EmployeeAssignmentsTabsProps {
  items?: EmployeeAssignmentItem[] | null;
  onSelectItem?: (item: EmployeeAssignmentItem) => void;
}

type TabKey = "all" | AssignmentStatus;

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "all", label: "ទាំងអស់" },
  { key: "active", label: "កំពុងកាន់" },
  { key: "pending_return", label: "រង់ចាំប្រគល់" },
  { key: "returned", label: "បានប្រគល់" },
];

function StatusBadge({ status }: { status: AssignmentStatus }) {
  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        កំពុងកាន់
      </span>
    );
  }
  if (status === "pending_return") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
        <Clock className="h-3.5 w-3.5" />
        រង់ចាំប្រគល់
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      បានប្រគល់
    </span>
  );
}

export function EmployeeAssignmentsTabs({
  items = [],
  onSelectItem,
}: EmployeeAssignmentsTabsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const safeItems = Array.isArray(items) ? items : [];

  const filteredItems = useMemo(() => {
    if (activeTab === "all") return safeItems;
    return safeItems.filter((item) => item.status === activeTab);
  }, [safeItems, activeTab]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      {/* Tabs Header */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 px-4 pt-3">
        {TABS.map((tab) => {
          const count =
            tab.key === "all"
              ? safeItems.length
              : safeItems.filter((i) => i.status === tab.key).length;
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? "border-[#E61E5A] text-[#E61E5A]"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>{tab.label}</span>
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Items List */}
      <div className="divide-y divide-slate-100">
        {filteredItems.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500">
            មិនមានទិន្នន័យទ្រព្យសកម្មសម្រាប់ tab នេះទេ។
          </div>
        ) : (
          filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem?.(item)}
              className="flex w-full flex-col gap-2 px-5 py-4 text-left transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <Laptop className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {item.assetName}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                      {item.assetCode}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>{item.category}</span>
                    {item.serialNumber && <span>SN: {item.serialNumber}</span>}
                    {item.branch && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {item.branch}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {item.assignedDate}
                    </span>
                  </div>
                </div>
              </div>

              <div className="sm:shrink-0">
                <StatusBadge status={item.status} />
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}