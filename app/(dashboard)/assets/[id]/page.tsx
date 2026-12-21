"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  UserCheck,
  Wrench,
} from "lucide-react";
import { EmptyState } from "@/components/feedback/EmptyState";

export type AssetDetailStatus =
  | "Assigned"
  | "Available"
  | "Maintenance"
  | "Pending Disposal";

interface AssetTimelineEvent {
  id: string;
  date: string;
  type: "Assigned" | "Returned" | "Maintenance" | "Registered";
  actor: string;
  note: string;
}

interface AssetDetailRecord {
  id: string;
  assetId: string;
  category: string;
  description: string;
  brandModel: string;
  serialNumber: string;
  branch: string;
  department: string;
  purchaseDate: string;
  warrantyUntil: string;
  estimatedValueUsd: number;
  assignedTo?: {
    employeeId: string;
    name: string;
    jobTitle: string;
    contact: string;
  };
  status: AssetDetailStatus;
  timeline: AssetTimelineEvent[];
}

const ASSET_RECORDS: Record<string, AssetDetailRecord> = {
  "1": {
    id: "1",
    assetId: "GG-IT-0001",
    category: "Laptop",
    description: "Dell Latitude 5440",
    brandModel: "Dell Latitude 5440 (i5-13th Gen / 16GB / 512GB)",
    serialNumber: "DL5440-8821",
    branch: "Head Office",
    department: "Finance",
    purchaseDate: "2025-03-12",
    warrantyUntil: "2028-03-12",
    estimatedValueUsd: 980,
    assignedTo: {
      employeeId: "EMP-001",
      name: "Employee A",
      jobTitle: "Finance Officer",
      contact: "012 xxx xxx",
    },
    status: "Assigned",
    timeline: [
      {
        id: "ev-1",
        date: "2026-01-15",
        type: "Assigned",
        actor: "Admin",
        note: "Assigned to EMP-001 (Employee A) with charger and bag.",
      },
      {
        id: "ev-2",
        date: "2025-03-12",
        type: "Registered",
        actor: "IT Procurement",
        note: "Registered into GGEAR Fixed Asset Register.",
      },
    ],
  },
  "6": {
    id: "6",
    assetId: "GG-IT-0015",
    category: "Laptop",
    description: "Lenovo ThinkPad T14",
    brandModel: "Lenovo ThinkPad T14 Gen 4 (Ryzen 7 / 16GB / 512GB)",
    serialNumber: "LNV-7741",
    branch: "Chbar Ampov",
    department: "IT",
    purchaseDate: "2025-08-20",
    warrantyUntil: "2028-08-20",
    estimatedValueUsd: 1120,
    status: "Available",
    timeline: [
      {
        id: "ev-3",
        date: "2025-08-20",
        type: "Registered",
        actor: "IT Procurement",
        note: "Ready for assignment at Chbar Ampov branch.",
      },
    ],
  },
  "7": {
    id: "7",
    assetId: "GG-PRN-0004",
    category: "Printer",
    description: "HP LaserJet Pro",
    brandModel: "HP LaserJet Pro M404dn",
    serialNumber: "HPL-3319",
    branch: "Chbar Ampov",
    department: "HR & Admin",
    purchaseDate: "2024-02-05",
    warrantyUntil: "2026-02-05",
    estimatedValueUsd: 420,
    status: "Maintenance",
    timeline: [
      {
        id: "ev-4",
        date: "2026-11-28",
        type: "Maintenance",
        actor: "IT Support",
        note: "Sent for fuser roller replacement.",
      },
    ],
  },
};

function getStatusBadgeClass(status: AssetDetailStatus) {
  switch (status) {
    case "Assigned":
      return "bg-[#E6F4EE] text-[#167C5B]";
    case "Available":
      return "bg-blue-50 text-[#335C9E]";
    case "Maintenance":
      return "bg-amber-50 text-amber-700";
    case "Pending Disposal":
      return "bg-rose-50 text-[#E61E5A]";
  }
}

function AssetDetailContent() {
  const params = useParams<{ id: string }>();
  const assetIdParam = params?.id ?? "1";

  const initialAsset = useMemo(
    () => ASSET_RECORDS[assetIdParam] ?? ASSET_RECORDS["1"],
    [assetIdParam]
  );

  const [asset, setAsset] = useState<AssetDetailRecord>(initialAsset);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleStatusUpdate = (nextStatus: AssetDetailStatus) => {
    const today = new Date().toISOString().slice(0, 10);
    setAsset((prev) => ({
      ...prev,
      status: nextStatus,
      timeline: [
        {
          id: `ev-${Date.now()}`,
          date: today,
          type:
            nextStatus === "Maintenance"
              ? "Maintenance"
              : nextStatus === "Assigned"
              ? "Assigned"
              : "Returned",
          actor: "Admin",
          note: `Status updated to ${nextStatus}.`,
        },
        ...prev.timeline,
      ],
    }));
    setSavedNotice(`Updated status to ${nextStatus}.`);
  };

  if (!asset) {
    return (
      <EmptyState
        title="Asset not found"
        description="The requested fixed asset record could not be located."
        actionLabel="Back to Asset Register"
        actionHref="/assets"
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <Link
          href="/assets"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Asset Register</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Update asset status"
            value={asset.status}
            onChange={(e) =>
              handleStatusUpdate(e.target.value as AssetDetailStatus)
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-[#4272B8] focus:outline-none"
          >
            <option value="Assigned">Assigned</option>
            <option value="Available">Available</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Pending Disposal">Pending Disposal</option>
          </select>

          <Link
            href="/assignments"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4272B8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#355F9C]"
          >
            <UserCheck className="h-4 w-4" />
            <span>Manage Assignment</span>
          </Link>
        </div>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#E6F4EE] px-4 py-2.5 text-sm font-medium text-[#167C5B]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Asset Header Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-800">
                {asset.assetId}
              </span>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(
                  asset.status
                )}`}
              >
                {asset.status}
              </span>
            </div>
            <h2 className="mt-2.5 text-2xl font-bold text-slate-900">
              {asset.description}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{asset.brandModel}</p>
          </div>

          <div className="rounded-xl bg-slate-50 px-4 py-3 text-left sm:text-right">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Estimated Value
            </div>
            <div className="mt-0.5 text-2xl font-bold text-[#335C9E]">
              ${asset.estimatedValueUsd.toLocaleString("en-US")}
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200/80 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Cpu className="h-4 w-4 text-slate-400" />
              <span>Category &amp; Serial</span>
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-900">
              {asset.category}
            </div>
            <div className="mt-0.5 font-mono text-xs text-slate-600">
              {asset.serialNumber}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Building2 className="h-4 w-4 text-slate-400" />
              <span>Branch &amp; Department</span>
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-900">
              {asset.branch}
            </div>
            <div className="mt-0.5 text-xs text-slate-600">
              {asset.department}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>Purchase Date</span>
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-900">
              {asset.purchaseDate}
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
              <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
              <span>Warranty: {asset.warrantyUntil}</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <UserCheck className="h-4 w-4 text-slate-400" />
              <span>Current Holder</span>
            </div>
            {asset.assignedTo ? (
              <>
                <div className="mt-2 text-sm font-semibold text-slate-900">
                  {asset.assignedTo.employeeId} — {asset.assignedTo.name}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  {asset.assignedTo.jobTitle} · {asset.assignedTo.contact}
                </div>
              </>
            ) : (
              <div className="mt-2 text-sm font-medium text-slate-400">
                Unassigned
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Lifecycle & Audit Timeline */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-[#335C9E]" />
          <h3 className="text-lg font-bold text-slate-900">
            Asset Lifecycle &amp; Audit Log
          </h3>
        </div>

        <div className="mt-4">
          {asset.timeline.length === 0 ? (
            <EmptyState
              title="No lifecycle events"
              description="No audit entries have been recorded for this asset yet."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Event</th>
                    <th className="px-4 py-3 font-semibold">Actor</th>
                    <th className="px-4 py-3 font-semibold">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {asset.timeline.map((event) => (
                    <tr key={event.id}>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {event.date}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {event.type}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {event.actor}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{event.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function AssetDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-40 w-full animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-64 w-full animate-pulse rounded-2xl bg-slate-100" />
        </div>
      }
    >
      <AssetDetailContent />
    </Suspense>
  );
}