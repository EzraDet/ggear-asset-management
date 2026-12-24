"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";

export default function NewAssetContent() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    assetCode: "",
    category: "Laptop",
    description: "",
    brandModel: "",
    serialNumber: "",
    branch: "Head Office",
    department: "Finance",
    purchaseDate: "",
    warrantyUntil: "",
    estimatedValueUsd: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          estimatedValueUsd: Number(form.estimatedValueUsd || 0),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create asset");
      }

      router.push("/assets");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to create asset");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">New Asset</h2>
          <p className="text-sm text-slate-500">
            បង្កើតទ្រព្យសម្បត្តិថ្មីក្នុងប្រព័ន្ធ
          </p>
        </div>

        <Link
          href="/assets"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Asset Register</span>
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Asset Code
            </label>
            <input
              name="assetCode"
              required
              value={form.assetCode}
              onChange={handleChange}
              placeholder="GG-IT-0001"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#4272B8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="Laptop">Laptop</option>
              <option value="Monitor">Monitor</option>
              <option value="Mobile Phone">Mobile Phone</option>
              <option value="Headset">Headset</option>
              <option value="Furniture">Furniture</option>
              <option value="Printer">Printer</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>
            <input
              name="description"
              required
              value={form.description}
              onChange={handleChange}
              placeholder="Dell Latitude 5440"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#4272B8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Brand / Model
            </label>
            <input
              name="brandModel"
              value={form.brandModel}
              onChange={handleChange}
              placeholder="Dell Latitude 5440 (i5/16GB/512GB)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#4272B8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Serial Number
            </label>
            <input
              name="serialNumber"
              value={form.serialNumber}
              onChange={handleChange}
              placeholder="DL5440-8821"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#4272B8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Branch
            </label>
            <select
              name="branch"
              value={form.branch}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="Head Office">Head Office</option>
              <option value="Chbar Ampov">Chbar Ampov</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Department
            </label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="Finance">Finance</option>
              <option value="IT">IT</option>
              <option value="HR & Admin">HR & Admin</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Purchase Date
            </label>
            <input
              type="date"
              name="purchaseDate"
              value={form.purchaseDate}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Warranty Until
            </label>
            <input
              type="date"
              name="warrantyUntil"
              value={form.warrantyUntil}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Estimated Value (USD)
            </label>
            <input
              type="number"
              name="estimatedValueUsd"
              value={form.estimatedValueUsd}
              onChange={handleChange}
              placeholder="980"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#4272B8] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-[#4272B8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#355F9C] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{loading ? "កំពុងរក្សាទុក..." : "Save Asset"}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}