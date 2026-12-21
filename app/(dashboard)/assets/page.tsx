"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, Eye, RotateCcw } from "lucide-react";
import { EmptyState } from "@/components/feedback/EmptyState";

export type AssetStatus =
  | "Assigned"
  | "Available"
  | "Maintenance"
  | "Pending Disposal";

export interface AssetItem {
  id: string;
  assetId: string;
  category: string;
  description: string;
  serialNumber: string;
  branch: string;
  department: string;
  assignedTo?: string;
  status: AssetStatus;
}

const INITIAL_ASSETS: AssetItem[] = [
  {
    id: "1",
    assetId: "GG-IT-0001",
    category: "Laptop",
    description: "Dell Latitude 5440",
    serialNumber: "DL5440-8821",
    branch: "Head Office",
    department: "Finance",
    assignedTo: "EMP-001 (Employee A)",
    status: "Assigned",
  },
  {
    id: "2",
    assetId: "GG-IT-0002",
    category: "Monitor",
    description: "Dell 24-inch",
    serialNumber: "DL24-4410",
    branch: "Head Office",
    department: "Finance",
    assignedTo: "EMP-001 (Employee A)",
    status: "Assigned",
  },
  {
    id: "3",
    assetId: "GG-MOB-0001",
    category: "Mobile Phone",
    description: "Samsung Galaxy",
    serialNumber: "SMG-9920",
    branch: "Head Office",
    department: "Finance",
    assignedTo: "EMP-001 (Employee A)",
    status: "Assigned",
  },
  {
    id: "4",
    assetId: "GG-ACC-0001",
    category: "Headset",
    description: "Jabra Headset",
    serialNumber: "JBR-1039",
    branch: "Head Office",
    department: "Finance",
    assignedTo: "EMP-001 (Employee A)",
    status: "Assigned",
  },
  {
    id: "5",
    assetId: "GG-FUR-0001",
    category: "Furniture",
    description: "Office Chair",
    serialNumber: "CHR-0072",
    branch: "Head Office",
    department: "Finance",
    assignedTo: "EMP-001 (Employee A)",
    status: "Assigned",
  },
  {
    id: "6",
    assetId: "GG-IT-0015",
    category: "Laptop",
    description: "Lenovo ThinkPad T14",
    serialNumber: "LNV-7741",
    branch: "Chbar Ampov",
    department: "IT",
    status: "Available",
  },
  {
    id: "7",
    assetId: "GG-PRN-0004",
    category: "Printer",
    description: "HP LaserJet Pro",
    serialNumber: "HPL-3319",
    branch: "Chbar Ampov",
    department: "HR & Admin",
    status: "Maintenance",
  },
  {
    id: "8",
    assetId: "GG-IT-0003",
    category: "Desktop",
    description: "OptiPlex 3080 (Old)",
    serialNumber: "OPT-0012",
    branch: "Head Office",
    department: "IT",
    status: "Pending Disposal",
  },
];

function getStatusBadgeClass(status: AssetStatus) {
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

export default function AssetsPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");

  const categories = useMemo(
    () => Array.from(new Set(INITIAL_ASSETS.map((a) => a.category))),
    []
  );

  const branches = useMemo(
    () => Array.from(new Set(INITIAL_ASSETS.map((a) => a.branch))),
    []
  );

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();

    return INITIAL_ASSETS.filter((item) => {
      const matchCategory =
        categoryFilter === "all" || item.category === categoryFilter;
      const matchStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchBranch = branchFilter === "all" || item.branch === branchFilter;
      const matchSearch =
        !q ||
        item.assetId.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.serialNumber.toLowerCase().includes(q) ||
        (item.assignedTo?.toLowerCase().includes(q) ?? false);

      return matchCategory && matchStatus && matchBranch && matchSearch;
    });
  }, [search, categoryFilter, statusFilter, branchFilter]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    categoryFilter !== "all" ||
    statusFilter !== "all" ||
    branchFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setBranchFilter("all");
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Asset Register</h2>
            <p className="text-sm text-slate-500">
              Showing {filteredAssets.length} of {INITIAL_ASSETS.length} fixed
              assets
            </p>
          </div>

          <Link
            href="/assets/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4272B8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#355F9C]"
          >
            <Plus className="h-4 w-4" />
            <span>Register Asset</span>
          </Link>
        </div>

        {/* Filters */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Asset ID, description, serial, or employee..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4272B8] focus:outline-none focus:ring-2 focus:ring-[#4272B8]/20"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#4272B8] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by branch"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#4272B8] focus:outline-none"
          >
            <option value="all">All Branches</option>
            {branches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#4272B8] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="Assigned">Assigned</option>
            <option value="Available">Available</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Pending Disposal">Pending Disposal</option>
          </select>
        </div>

        {hasActiveFilters && (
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

        {/* Table */}
        <div className="mt-5">
          {filteredAssets.length === 0 ? (
            <EmptyState
              title="No matching assets"
              description="Try changing your search keyword or clearing active filters."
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
                      <th className="px-4 py-3 font-semibold">Serial No.</th>
                      <th className="px-4 py-3 font-semibold">Branch / Dept</th>
                      <th className="px-4 py-3 font-semibold">Assigned To</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {filteredAssets.map((asset) => (
                      <tr
                        key={asset.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {asset.assetId}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {asset.category}
                        </td>
                        <td className="px-4 py-3 text-slate-800">
                          {asset.description}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">
                          {asset.serialNumber}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          <div>{asset.branch}</div>
                          <div className="text-xs text-slate-500">
                            {asset.department}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {asset.assignedTo ?? (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusBadgeClass(
                              asset.status
                            )}`}
                          >
                            {asset.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/assets/${asset.id}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </Link>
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