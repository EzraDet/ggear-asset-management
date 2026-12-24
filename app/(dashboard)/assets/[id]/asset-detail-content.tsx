"use client";

import { useEffect, useState } from "react";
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

interface AssetTimelineEvent {
  id: number;
  date: string;
  type: string;
  actor: string;
  note: string;
}

interface AssetDetailRecord {
  id: number;
  assetId: string;
  category: string;
  description: string;
  brandModel: string | null;
  serialNumber: string | null;
  branch: string;
  department: string;
  purchaseDate: string | null;
  warrantyUntil: string | null;
  estimatedValueUsd: number;
  status: string;
  assignedTo?: {
    employeeId: string;
    name: string;
    jobTitle: string;
    contact: string;
  };
  timeline?: AssetTimelineEvent[];
}

export default function AssetDetailContent() {
  const params = useParams<{ id: string }>();
  const [asset, setAsset] = useState<AssetDetailRecord | null>(null);
  const [timeline, setTimeline] = useState<AssetTimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    setLoading(true);
    fetch(`/api/assets/${params.id}`)
      .then((res) => {
        const contentType = res.headers.get("content-type") || "";
        if (!res.ok || !contentType.includes("application/json")) {
          throw new Error("Failed to load asset");
        }
        return res.json();
      })
      .then((data) => {
        if (data.asset) setAsset(data.asset);
        if (Array.isArray(data.timeline)) setTimeline(data.timeline);
      })
      .catch((err) => console.error("Failed to load asset detail:", err))
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return (
      <div className="py-10 text-center text-sm text-slate-500">
        Loading asset detail...
      </div>
    );
  }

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

  const safeTimeline = Array.isArray(timeline)
    ? timeline
    : Array.isArray(asset.timeline)
    ? asset.timeline
    : [];

  return (
    <div className="space-y-6">
      <Link
        href="/assets"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Asset Register</span>
      </Link>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-800">
            {asset.assetId}
          </span>
          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 capitalize">
            {asset.status}
          </span>
        </div>
        <h2 className="mt-2.5 text-2xl font-bold text-slate-900">
          {asset.description}
        </h2>
        <p className="mt-1 text-sm text-slate-500">{asset.brandModel}</p>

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
              {asset.purchaseDate ?? "-"}
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
              <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
              <span>Warranty: {asset.warrantyUntil ?? "-"}</span>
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

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-[#335C9E]" />
          <h3 className="text-lg font-bold text-slate-900">
            Asset Lifecycle &amp; Audit Log
          </h3>
        </div>

        <div className="mt-4">
          {safeTimeline.length === 0 ? (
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
                  {safeTimeline.map((event, index) => (
                    <tr key={`${event.id ?? index}-${index}`}>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {event.date}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {event.type}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {event.actor}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {event.note}
                      </td>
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