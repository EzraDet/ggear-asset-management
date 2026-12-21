"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  Building2,
  CheckCircle2,
  Database,
  Loader2,
  Save,
  ShieldCheck,
} from "lucide-react";
import { z } from "zod";

const settingsSchema = z.object({
  organizationName: z.string().trim().min(2, "សូមបញ្ចូលឈ្មោះស្ថាប័ន។"),
  defaultBranch: z.string().trim().min(2, "សូមបញ្ចូលសាខាគោល។"),
  assetCodePrefix: z
    .string()
    .trim()
    .min(2, "យ៉ាងហោចណាស់ ២ អក្សរ")
    .max(10, "មិនលើសពី ១០ អក្សរ"),
  depreciationYears: z.coerce.number().int().min(1).max(50),
  sessionTimeoutMinutes: z.coerce.number().int().min(5).max(1440),
  emailAlerts: z.boolean(),
  warrantyReminders: z.boolean(),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

const INITIAL_SETTINGS: SettingsFormValues = {
  organizationName: "GGEAR Group",
  defaultBranch: "Head Office — Phnom Penh",
  assetCodePrefix: "GGR",
  depreciationYears: 5,
  sessionTimeoutMinutes: 60,
  emailAlerts: true,
  warrantyReminders: true,
};

export default function SettingsPage() {
  const [values, setValues] = useState<SettingsFormValues>(INITIAL_SETTINGS);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const updateField = <K extends keyof SettingsFormValues>(
    field: K,
    value: SettingsFormValues[K],
  ) => {
    setSavedNotice(null);
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavedNotice(null);

    const parsed = settingsSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      const mapped: Record<string, string> = {};
      for (const [key, msgs] of Object.entries(fieldErrors)) {
        if (msgs?.[0]) mapped[key] = msgs[0];
      }
      setErrors(mapped);
      return;
    }

    setIsSaving(true);
    try {
      // Replace with Supabase system_settings upsert / API route when ready.
      await new Promise((resolve) => setTimeout(resolve, 350));
      setValues({
        ...parsed.data,
        assetCodePrefix: parsed.data.assetCodePrefix.toUpperCase(),
      });
      setSavedNotice("បានរក្សាទុកការកំណត់ប្រព័ន្ធរួចរាល់។");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-[#E61E5A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>ត្រឡប់ទៅ Dashboard</span>
          </Link>
          <h2 className="font-[family-name:var(--font-kantumruy)] text-xl font-bold text-slate-900">
            ការកំណត់ប្រព័ន្ធ (Settings)
          </h2>
          <p className="text-xs text-slate-500">
            គ្រប់គ្រងព័ត៌មានស្ថាប័ន លេខកូដទ្រព្យសកម្ម សុវត្ថិភាព session និងការជូនដំណឹង
          </p>
        </div>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{savedNotice}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Organization & Asset Coding */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <Building2 className="h-5 w-5 text-[#E61E5A]" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                ព័ត៌មានស្ថាប័ន និងកូដទ្រព្យសកម្ម
              </h3>
              <p className="text-xs text-slate-500">
                កំណត់ឈ្មោះក្រុមហ៊ុន សាខាគោល និងរយៈពេលកាត់រំលស់លំនាំដើម
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="organizationName"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                ឈ្មោះស្ថាប័ន
              </label>
              <input
                id="organizationName"
                type="text"
                value={values.organizationName}
                onChange={(e) => updateField("organizationName", e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#E61E5A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
              />
              {errors.organizationName && (
                <p className="mt-1 text-xs text-[#E61E5A]">{errors.organizationName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="defaultBranch"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                សាខាគោល (Default Branch)
              </label>
              <input
                id="defaultBranch"
                type="text"
                value={values.defaultBranch}
                onChange={(e) => updateField("defaultBranch", e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#E61E5A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
              />
              {errors.defaultBranch && (
                <p className="mt-1 text-xs text-[#E61E5A]">{errors.defaultBranch}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="assetCodePrefix"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Prefix លេខកូដទ្រព្យសកម្ម
              </label>
              <input
                id="assetCodePrefix"
                type="text"
                value={values.assetCodePrefix}
                onChange={(e) => updateField("assetCodePrefix", e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm uppercase text-slate-900 focus:border-[#E61E5A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
              />
              {errors.assetCodePrefix && (
                <p className="mt-1 text-xs text-[#E61E5A]">{errors.assetCodePrefix}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="depreciationYears"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                រយៈពេលកាត់រំលស់លំនាំដើម (ឆ្នាំ)
              </label>
              <input
                id="depreciationYears"
                type="number"
                min={1}
                max={50}
                value={values.depreciationYears}
                onChange={(e) =>
                  updateField("depreciationYears", Number(e.target.value))
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#E61E5A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
              />
              {errors.depreciationYears && (
                <p className="mt-1 text-xs text-[#E61E5A]">{errors.depreciationYears}</p>
              )}
            </div>
          </div>
        </section>

        {/* Security & Session */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <ShieldCheck className="h-5 w-5 text-[#E61E5A]" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                សុវត្ថិភាព និង Session
              </h3>
              <p className="text-xs text-slate-500">
                កំណត់រយៈពេលផុតកំណត់ cookie និងការការពារគណនីអ្នកគ្រប់គ្រង
              </p>
            </div>
          </div>

          <div className="max-w-xs">
            <label
              htmlFor="sessionTimeoutMinutes"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Session Timeout (នាទី)
            </label>
            <input
              id="sessionTimeoutMinutes"
              type="number"
              min={5}
              max={1440}
              value={values.sessionTimeoutMinutes}
              onChange={(e) =>
                updateField("sessionTimeoutMinutes", Number(e.target.value))
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#E61E5A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
            />
            {errors.sessionTimeoutMinutes && (
              <p className="mt-1 text-xs text-[#E61E5A]">
                {errors.sessionTimeoutMinutes}
              </p>
            )}
          </div>
        </section>

        {/* Notifications & Database Status */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <Bell className="h-5 w-5 text-[#E61E5A]" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                ការជូនដំណឹង និងស្ថានភាព Database
              </h3>
              <p className="text-xs text-slate-500">
                ជ្រើសរើសការជូនដំណឹងអំពីការប្រគល់ទ្រព្យសកម្ម និងការធានា
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3.5 hover:bg-slate-50">
              <span className="text-sm text-slate-700">
                ផ្ញើអ៊ីមែលជូនដំណឹងពេលមានការប្រគល់ ឬផ្ទេរទ្រព្យសកម្ម
              </span>
              <input
                type="checkbox"
                checked={values.emailAlerts}
                onChange={(e) => updateField("emailAlerts", e.target.checked)}
                className="h-4 w-4 accent-[#E61E5A]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3.5 hover:bg-slate-50">
              <span className="text-sm text-slate-700">
                រំលឹកមុនថ្ងៃផុតកំណត់ការធានា (Warranty Expiry)
              </span>
              <input
                type="checkbox"
                checked={values.warrantyReminders}
                onChange={(e) => updateField("warrantyReminders", e.target.checked)}
                className="h-4 w-4 accent-[#E61E5A]"
              />
            </label>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            <Database className="h-4 w-4 text-slate-400" />
            <span>
              Supabase integration: រង់ចាំភ្ជាប់ environment variables ពិតប្រាកដ (បច្ចុប្បន្នប្រើ local state)
            </span>
          </div>
        </section>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              setValues(INITIAL_SETTINGS);
              setErrors({});
              setSavedNotice(null);
            }}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            កំណត់ដើមវិញ
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E61E5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#CF184E] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{isSaving ? "កំពុងរក្សាទុក..." : "រក្សាទុកការកំណត់"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}