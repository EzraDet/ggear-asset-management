"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { ArrowLeft, CheckCircle2, Loader2, Save } from "lucide-react";

const assetSchema = z.object({
  assetId: z
    .string()
    .trim()
    .min(4, "Asset ID is required (e.g. GG-IT-0020)."),
  category: z.string().min(1, "Please select a category."),
  description: z.string().trim().min(2, "Description is required."),
  brandModel: z.string().trim().min(2, "Brand / Model is required."),
  serialNumber: z.string().trim().min(2, "Serial number is required."),
  branch: z.string().min(1, "Please select a branch."),
  department: z.string().min(1, "Please select a department."),
  purchaseDate: z.string().min(1, "Purchase date is required."),
  warrantyUntil: z.string().optional(),
  estimatedValueUsd: z
    .string()
    .refine(
      (val) => !Number.isNaN(Number(val)) && Number(val) >= 0,
      "Value must be a valid positive number."
    ),
  status: z.enum(["Available", "Assigned", "Maintenance", "Pending Disposal"]),
  note: z.string().optional(),
});

type AssetFormData = z.infer<typeof assetSchema>;
type FieldErrors = Partial<Record<keyof AssetFormData, string>>;

const INITIAL_FORM: AssetFormData = {
  assetId: "GG-IT-0020",
  category: "Laptop",
  description: "",
  brandModel: "",
  serialNumber: "",
  branch: "Head Office",
  department: "IT",
  purchaseDate: new Date().toISOString().slice(0, 10),
  warrantyUntil: "",
  estimatedValueUsd: "0",
  status: "Available",
  note: "",
};

export default function NewAssetPage() {
  const router = useRouter();
  const [form, setForm] = useState<AssetFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleChange = <K extends keyof AssetFormData>(
    key: K,
    value: AssetFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSuccessMessage(null);

    const parsed = assetSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof AssetFormData;
        if (!nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      // ពេលក្រោយអាចជំនួសដោយ POST /api/assets ឬ Supabase insert
      await new Promise((resolve) => setTimeout(resolve, 600));
      setSuccessMessage(`Asset ${parsed.data.assetId} registered successfully.`);
      setTimeout(() => {
        router.push("/assets");
        router.refresh();
      }, 900);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/assets"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Asset Register</span>
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Register New Fixed Asset
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Add hardware, furniture, or equipment to the GGEAR Asset Register.
          </p>
        </div>

        {successMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#E6F4EE] px-4 py-3 text-sm font-medium text-[#167C5B]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Asset ID */}
            <div>
              <label
                htmlFor="assetId"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Asset ID <span className="text-[#E61E5A]">*</span>
              </label>
              <input
                id="assetId"
                type="text"
                value={form.assetId}
                onChange={(e) => handleChange("assetId", e.target.value)}
                placeholder="GG-IT-0020"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4272B8] focus:outline-none focus:ring-2 focus:ring-[#4272B8]/20"
              />
              {errors.assetId && (
                <p className="mt-1 text-xs text-[#E61E5A]">{errors.assetId}</p>
              )}
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="category"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Category <span className="text-[#E61E5A]">*</span>
              </label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => handleChange("category", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4272B8] focus:outline-none"
              >
                <option value="Laptop">Laptop</option>
                <option value="Desktop">Desktop</option>
                <option value="Monitor">Monitor</option>
                <option value="Mobile Phone">Mobile Phone</option>
                <option value="Printer">Printer</option>
                <option value="Headset">Headset</option>
                <option value="Furniture">Furniture</option>
              </select>
              {errors.category && (
                <p className="mt-1 text-xs text-[#E61E5A]">{errors.category}</p>
              )}
            </div>

            {/* Serial Number */}
            <div>
              <label
                htmlFor="serialNumber"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Serial Number <span className="text-[#E61E5A]">*</span>
              </label>
              <input
                id="serialNumber"
                type="text"
                value={form.serialNumber}
                onChange={(e) => handleChange("serialNumber", e.target.value)}
                placeholder="e.g. DL5440-9012"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-[#4272B8] focus:outline-none focus:ring-2 focus:ring-[#4272B8]/20"
              />
              {errors.serialNumber && (
                <p className="mt-1 text-xs text-[#E61E5A]">
                  {errors.serialNumber}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="md:col-span-2 lg:col-span-1">
              <label
                htmlFor="description"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Short Description <span className="text-[#E61E5A]">*</span>
              </label>
              <input
                id="description"
                type="text"
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="e.g. Dell Latitude 5440"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4272B8] focus:outline-none focus:ring-2 focus:ring-[#4272B8]/20"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-[#E61E5A]">
                  {errors.description}
                </p>
              )}
            </div>

            {/* Brand / Model */}
            <div className="md:col-span-2">
              <label
                htmlFor="brandModel"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Brand / Specification <span className="text-[#E61E5A]">*</span>
              </label>
              <input
                id="brandModel"
                type="text"
                value={form.brandModel}
                onChange={(e) => handleChange("brandModel", e.target.value)}
                placeholder="e.g. Intel Core i5-13th Gen / 16GB RAM / 512GB SSD"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4272B8] focus:outline-none focus:ring-2 focus:ring-[#4272B8]/20"
              />
              {errors.brandModel && (
                <p className="mt-1 text-xs text-[#E61E5A]">
                  {errors.brandModel}
                </p>
              )}
            </div>

            {/* Branch */}
            <div>
              <label
                htmlFor="branch"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Branch <span className="text-[#E61E5A]">*</span>
              </label>
              <select
                id="branch"
                value={form.branch}
                onChange={(e) => handleChange("branch", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4272B8] focus:outline-none"
              >
                <option value="Head Office">Head Office</option>
                <option value="Chbar Ampov">Chbar Ampov</option>
              </select>
            </div>

            {/* Department */}
            <div>
              <label
                htmlFor="department"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Department <span className="text-[#E61E5A]">*</span>
              </label>
              <select
                id="department"
                value={form.department}
                onChange={(e) => handleChange("department", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4272B8] focus:outline-none"
              >
                <option value="IT">IT</option>
                <option value="Finance">Finance</option>
                <option value="HR & Admin">HR &amp; Admin</option>
                <option value="Sales & Marketing">Sales &amp; Marketing</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label
                htmlFor="status"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Initial Status
              </label>
              <select
                id="status"
                value={form.status}
                onChange={(e) =>
                  handleChange(
                    "status",
                    e.target.value as AssetFormData["status"]
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4272B8] focus:outline-none"
              >
                <option value="Available">Available</option>
                <option value="Assigned">Assigned</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Pending Disposal">Pending Disposal</option>
              </select>
            </div>

            {/* Purchase Date */}
            <div>
              <label
                htmlFor="purchaseDate"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Purchase Date <span className="text-[#E61E5A]">*</span>
              </label>
              <input
                id="purchaseDate"
                type="date"
                value={form.purchaseDate}
                onChange={(e) => handleChange("purchaseDate", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4272B8] focus:outline-none"
              />
              {errors.purchaseDate && (
                <p className="mt-1 text-xs text-[#E61E5A]">
                  {errors.purchaseDate}
                </p>
              )}
            </div>

            {/* Warranty Until */}
            <div>
              <label
                htmlFor="warrantyUntil"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Warranty Until
              </label>
              <input
                id="warrantyUntil"
                type="date"
                value={form.warrantyUntil ?? ""}
                onChange={(e) => handleChange("warrantyUntil", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4272B8] focus:outline-none"
              />
            </div>

            {/* Estimated Value */}
            <div>
              <label
                htmlFor="estimatedValueUsd"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Estimated Value (USD)
              </label>
              <input
                id="estimatedValueUsd"
                type="number"
                min="0"
                step="0.01"
                value={form.estimatedValueUsd}
                onChange={(e) =>
                  handleChange("estimatedValueUsd", e.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4272B8] focus:outline-none"
              />
              {errors.estimatedValueUsd && (
                <p className="mt-1 text-xs text-[#E61E5A]">
                  {errors.estimatedValueUsd}
                </p>
              )}
            </div>
          </div>

          {/* Note */}
          <div>
            <label
              htmlFor="note"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Notes (Optional)
            </label>
            <textarea
              id="note"
              rows={3}
              value={form.note ?? ""}
              onChange={(e) => handleChange("note", e.target.value)}
              placeholder="Accessories included, supplier reference, or condition notes..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4272B8] focus:outline-none focus:ring-2 focus:ring-[#4272B8]/20"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link
              href="/assets"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#4272B8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#355F9C] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Save Asset</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}