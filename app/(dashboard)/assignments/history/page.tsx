"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Laptop,
  MapPin,
  RotateCcw,
  Search,
  User,
} from "lucide-react";
import { EmptyState } from "@/components/feedback/EmptyState";

type HistoryActionType = "assigned" | "returned" | "transferred" | "pending_return";

interface AssignmentHistoryRecord {
  id: string;
  assetCode: string;
  assetName: string;
  serialNumber: string;
  employeeName: string;
  employeeCode: string;
  branch: string;
  action: HistoryActionType;
  actionDate: string;
  notes?: string;
}

const INITIAL_HISTORY: AssignmentHistoryRecord[] = [
  {
    id: "hist-1",
    assetCode: "GGR-LAP-0104",
    assetName: "MacBook Pro 14\" M3",
    serialNumber: "C02ZL19AMD6R",
    employeeName: "សុខ វាសនា",
    employeeCode: "EMP-018",
    branch: "Head Office — Phnom Penh",
    action: "assigned",
    actionDate: "2026-11-12",
    notes: "ប្រគល់ជូនផ្នែក IT & Operations",
  },
  {
    id: "hist-2",
    assetCode: "GGR-MON-0042",
    assetName: "LG UltraWide 34\" Monitor",
    serialNumber: "408MXKL9821",
    employeeName: "ចាន់ ធីតា",
    employeeCode: "EMP-027",
    branch: "Chbar Ampov BrandShop",
    action: "pending_return",
    actionDate: "2026-12-04",
    notes: "រង់ចាំផ្ទៀងផ្ទាត់ស្ថានភាពអេក្រង់",
  },
  {
    id: "hist-3",
    assetCode: "GGR-AC-0019",
    assetName: "LG DUALCOOL HS-18IPX3",
    serialNumber: "509KACX3011",
    employeeName: "ហេង ពិសិដ្ឋ",
    employeeCode: "EMP-009",
    branch: "Siem Reap Branch",
    action: "transferred",
    actionDate: "2026-12-10",
    notes: "ផ្ទេរពីឃ្លាំងកណ្តាលទៅសាខាសៀមរាប",
  },
  {
    id: "hist-4",
    assetCode: "GGR-LAP-0061",
    assetName: "ThinkPad X1 Carbon Gen 11",
    serialNumber: "PF-48N210",
    employeeName: "Meas Dara",
    employeeCode: "EMP-033",
    branch: "Head Office — Phnom Penh",
    action: "returned",
    actionDate: "2026-12-18",
    notes: "បានប្រគល់ត្រឡប់ចូលឃ្លាំងរួចរាល់",
  },
];

function ActionBadge({ action }: { action: HistoryActionType }) {
  switch (action) {
    case "assigned":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          បានប្រគល់ជូន
        </span>
      );
    case "pending_return":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
          <Clock className="h-3.5 w-3.5" />
          រង់ចាំប្រគល់
        </span>
      );
    case "transferred":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
          <RotateCcw className="h-3.5 w-3.5" />
          បានផ្ទេរសាខា
        </span>
      );
    case "returned":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          ប្រគល់ចូលឃ្លាំង
        </span>
      );
  }
}

export default function AssignmentHistoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState<"all" | HistoryActionType>("all");
  const [branchFilter, setBranchFilter] = useState("all");

  const branchOptions = useMemo(() => {
    const unique = Array.from(new Set(INITIAL_HISTORY.map((item) => item.branch)));
    return unique;
  }, []);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return INITIAL_HISTORY.filter((record) => {
      if (actionFilter !== "all" && record.action !== actionFilter) {
        return false;
      }
      if (branchFilter !== "all" && record.branch !== branchFilter) {
        return false;
      }
      if (!q) return true;

      return (
        record.assetCode.toLowerCase().includes(q) ||
        record.assetName.toLowerCase().includes(q) ||
        record.serialNumber.toLowerCase().includes(q) ||
        record.employeeName.toLowerCase().includes(q) ||
        record.employeeCode.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, actionFilter, branchFilter]);

  const handleReset = () => {
    setSearchQuery("");
    setActionFilter("all");
    setBranchFilter("all");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/assignments"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-[#E61E5A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>ត្រឡប់ទៅការប្រគល់ទ្រព្យសកម្ម (Assignments)</span>
          </Link>
          <h2 className="font-[family-name:var(--font-kantumruy)] text-xl font-bold text-slate-900">
            ប្រវត្តិប្រគល់ និងទទួលទ្រព្យសកម្ម
          </h2>
          <p className="text-xs text-slate-500">
            កំណត់ត្រាប្រតិបត្តិការចុងក្រោយរបស់បុគ្គលិក និងសាខា GGEAR Group
          </p>
        </div>

        <Link
          href="/assets"
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
        >
          មើលបញ្ជីទ្រព្យសកម្ម
        </Link>
      </div>

      {/* Filters */}
      <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ស្វែងរកតាមលេខកូដ ឈ្មោះទ្រព្យសកម្ម Serial ឬបុគ្គលិក..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E61E5A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value as "all" | HistoryActionType)}
            aria-label="Filter by action"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E61E5A] focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
          >
            <option value="all">ប្រតិបត្តិការទាំងអស់</option>
            <option value="assigned">បានប្រគល់ជូន</option>
            <option value="pending_return">រង់ចាំប្រគល់</option>
            <option value="transferred">បានផ្ទេរសាខា</option>
            <option value="returned">ប្រគល់ចូលឃ្លាំង</option>
          </select>

          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            aria-label="Filter by branch"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E61E5A] focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
          >
            <option value="all">សាខាទាំងអស់</option>
            {branchOptions.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          <RotateCcw className="h-4 w-4" />
          <span>កំណត់ឡើងវិញ</span>
        </button>
      </section>

      {/* History Table */}
      {filteredRecords.length === 0 ? (
        <EmptyState
          title="រកមិនឃើញប្រវត្តិប្រតិបត្តិការ"
          description="សូមប្តូរពាក្យស្វែងរក ឬកំណត់តម្រងឡើងវិញ ដើម្បីមើលកំណត់ត្រាផ្សេងទៀត។"
          actionLabel="កំណត់តម្រងឡើងវិញ"
          onAction={handleReset}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">ទ្រព្យសកម្ម</th>
                  <th className="px-4 py-3">បុគ្គលិក</th>
                  <th className="px-4 py-3">សាខា</th>
                  <th className="px-4 py-3">ស្ថានភាព</th>
                  <th className="px-4 py-3">កាលបរិច្ឆេទ</th>
                  <th className="px-4 py-3">កំណត់សម្គាល់</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-4 py-3.5">
                      <div className="flex items-start gap-2.5">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                          <Laptop className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{record.assetName}</p>
                          <p className="text-xs text-slate-500">
                            <span className="font-mono">{record.assetCode}</span> · SN:{" "}
                            <span className="font-mono">{record.serialNumber}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="inline-flex items-center gap-1.5 text-slate-800">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-medium">{record.employeeName}</span>
                      </div>
                      <p className="pl-5 text-xs text-slate-500">{record.employeeCode}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {record.branch}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <ActionBadge action={record.action} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {record.actionDate}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {record.notes ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}