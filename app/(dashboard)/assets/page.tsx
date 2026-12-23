"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, Search } from "lucide-react";

interface AssetRow {
  id: number;
  assetId: string;
  category: string;
  description: string;
  brandModel: string | null;
  serialNumber: string | null;
  branch: string | null;
  department: string | null;
  estimatedValueUsd: string | number | null;
  status: string;
}

function getStatusClass(status: string) {
  const s = status.toLowerCase();
  if (s === "assigned") return "bg-[#E6F4EE] text-[#167C5B]";
  if (s === "available") return "bg-blue-50 text-[#335C9E]";
  if (s === "maintenance") return "bg-amber-50 text-amber-700";
  if (s === "pending_disposal" || s === "pending disposal")
    return "bg-rose-50 text-[#E61E5A]";
  return "bg-slate-100 text-slate-700";
}

function AssetsContent() {
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("all");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (branch !== "all") params.set("branch", branch);
    if (status !== "all") params.set("status", status);

    fetch(`/api/assets?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.assets)) setAssets(data.assets);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, branch, status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Asset Register</h2>
          <p className="text-sm text-slate-500">
            View and manage all registered fixed assets.
          </p>
        </div>

        <Link
          href="/assets/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[#4272B8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#355F9C]"
        >
          <PlusCircle className="h-4 w-4" />
          <span>New Asset</span>
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Asset ID, description, serial..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[#4272B8] focus:outline-none"
            />
          </div>

          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="all">All Branches</option>
            <option value="head-office">Head Office</option>
            <option value="chbar-ampov">Chbar Ampov</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="assigned">Assigned</option>
            <option value="available">Available</option>
            <option value="maintenance">Maintenance</option>
            <option value="pending_disposal">Pending Disposal</option>
          </select>
        </div>

        {/* Table */}
        <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
          {loading ? (
            <div className="p-6 text-center text-sm text-slate-500">
              Loading assets...
            </div>
          ) : assets.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              No assets found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                    <th className="px-4 py-3 font-semibold">Asset ID</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Description</th>
                    <th className="px-4 py-3 font-semibold">Branch</th>
                    <th className="px-4 py-3 font-semibold">Department</th>
                    <th className="px-4 py-3 font-semibold">Value (USD)</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {assets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                        <Link
                          href={`/assets/${asset.id}`}
                          className="hover:text-[#335C9E] hover:underline"
                        >
                          {asset.assetId}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {asset.category}
                      </td>
                      <td className="px-4 py-3 text-slate-800">
                        {asset.description}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {asset.branch ?? "-"}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {asset.department ?? "-"}
                      </td>
                      <td className="px-4 py-3 text-slate-900">
                        $
                        {Number(asset.estimatedValueUsd ?? 0).toLocaleString(
                          "en-US"
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getStatusClass(
                            asset.status
                          )}`}
                        >
                          {asset.status.replace("_", " ")}
                        </span>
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

export default function AssetsPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <AssetsContent />
    </Suspense>
  );
}