"use client";

import { useEffect, useState } from "react";
import { Save, User, Building2, Shield, CheckCircle2 } from "lucide-react";

interface SessionUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

export default function SettingContent() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [company, setCompany] = useState({
    companyName: "GGEAR Group",
    branchDefault: "Head Office",
    currency: "USD",
  });

  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingCompany, setSavingCompany] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser(data.user);
          setProfile({
            name: data.user.name ?? "",
            email: data.user.email ?? "",
          });
        }
      })
      .catch((err) => console.error("Failed to load session:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setSavedNotice(null);

    try {
      // TODO: បង្កើត API /api/settings/profile ដើម្បីរក្សាទុកព័ត៌មានអ្នកប្រើ
      await new Promise((resolve) => setTimeout(resolve, 500));
      setSavedNotice("Profile updated successfully.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCompanySave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCompany(true);
    setSavedNotice(null);

    try {
      // TODO: បង្កើត API /api/settings/company ដើម្បីរក្សាទុកការកំណត់ក្រុមហ៊ុន
      await new Promise((resolve) => setTimeout(resolve, 500));
      setSavedNotice("Company settings saved.");
    } finally {
      setSavingCompany(false);
    }
  };

  if (loading) {
    return (
      <div className="py-10 text-center text-sm text-slate-500">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Settings</h2>
        <p className="text-sm text-slate-500">
          គ្រប់គ្រងគណនី និងការកំណត់ប្រព័ន្ធរបស់អ្នក
        </p>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#E6F4EE] px-4 py-2.5 text-sm font-medium text-[#167C5B]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Profile Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <User className="h-5 w-5 text-[#335C9E]" />
          <h3 className="text-base font-bold text-slate-900">Admin Profile</h3>
        </div>

        <form onSubmit={handleProfileSave} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) =>
                setProfile((prev) => ({ ...prev, name: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#4272B8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              type="email"
              value={profile.email}
              disabled
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Role
            </label>
            <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">
              <Shield className="h-4 w-4" />
              <span>{user?.role ?? "admin"}</span>
            </div>
          </div>

          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-lg bg-[#4272B8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#355F9C] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{savingProfile ? "Saving..." : "Save Profile"}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Company Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-[#335C9E]" />
          <h3 className="text-base font-bold text-slate-900">
            Company Preferences
          </h3>
        </div>

        <form onSubmit={handleCompanySave} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Company Name
            </label>
            <input
              type="text"
              value={company.companyName}
              onChange={(e) =>
                setCompany((prev) => ({
                  ...prev,
                  companyName: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#4272B8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Default Branch
            </label>
            <select
              value={company.branchDefault}
              onChange={(e) =>
                setCompany((prev) => ({
                  ...prev,
                  branchDefault: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="Head Office">Head Office</option>
              <option value="Chbar Ampov">Chbar Ampov</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Currency
            </label>
            <select
              value={company.currency}
              onChange={(e) =>
                setCompany((prev) => ({ ...prev, currency: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="USD">USD ($)</option>
              <option value="KHR">KHR (៛)</option>
            </select>
          </div>

          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={savingCompany}
              className="inline-flex items-center gap-2 rounded-lg bg-[#4272B8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#355F9C] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{savingCompany ? "Saving..." : "Save Settings"}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Security Info */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-[#335C9E]" />
          <h3 className="text-base font-bold text-slate-900">Security</h3>
        </div>

        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <p>• Session របស់អ្នកត្រូវបានរក្សាទុកដោយ JWT (httpOnly Cookie)។</p>
          <p>• សូមប្តូរពាក្យសម្ងាត់ឱ្យបានទៀងទាត់ និងមិនត្រូវចែករំលែកឱ្យអ្នកផ្សេង។</p>
          <p>• សម្រាប់ Production សូមប្រាកដថាប្រើ HTTPS។</p>
        </div>
      </section>
    </div>
  );
}