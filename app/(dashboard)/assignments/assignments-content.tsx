"use client";

import { useEffect, useState } from "react";
import { UserCheck, RotateCcw, PlusCircle } from "lucide-react";
import Link from "next/link";

interface AssignmentRow {
  id: number;
  assetId: string;
  assetDescription: string;
  employeeId: string;
  employeeName: string;
  branch: string | null;
  assignedDate: string;
  returnedDate: string | null;
  status: string;
  note: string | null;
}

interface OptionItem {
  id: number;
  label: string;
}

export default function AssignmentsContent() {
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [assets, setAssets] = useState<OptionItem[]>([]);
  const [employees, setEmployees] = useState<OptionItem[]>([]);

  const [selectedAsset, setSelectedAsset] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/assignments");
      const data = await res.json();
      if (Array.isArray(data.assignments)) {
        setAssignments(data.assignments);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const [assetsRes, empRes] = await Promise.all([
        fetch("/api/assets?status=available"),
        fetch("/api/dashboard/employees"),
      ]);
      const assetsData = await assetsRes.json();
      const empData = await empRes.json();

      if (Array.isArray(assetsData.assets)) {
        setAssets(
          assetsData.assets.map((a: any) => ({
            id: a.id,
            label: `${a.assetId} — ${a.description}`,
          }))
        );
      }
      if (Array.isArray(empData.employees)) {
        setEmployees(
          empData.employees.map((e: any) => ({
            id: e.id,
            label: `${e.employeeId} — ${e.name}`,
          }))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAssignments();
    fetchOptions();
  }, []);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset || !selectedEmployee) {
      setMessage("សូមជ្រើសរើស Asset និង Employee");
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetId: Number(selectedAsset),
          employeeId: Number(selectedEmployee),
          note,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed");
      }

      setMessage("បានចាត់ចែងដោយជោគជ័យ!");
      setSelectedAsset("");
      setSelectedEmployee("");
      setNote("");
      fetchAssignments();
      fetchOptions();
    } catch (err: any) {
      setMessage(err.message || "Error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturn = async (id: number) => {
    if (!confirm("តើអ្នកប្រាកដថាចង់ទទួលទ្រព្យសម្បត្តិនេះវិញឬទេ?")) return;

    try {
      const res = await fetch(`/api/assignments/${id}/return`, {
        method: "POST",
      });
      if (res.ok) {
        setMessage("បានទទួលទ្រព្យសម្បត្តិវិញដោយជោគជ័យ!");
        fetchAssignments();
        fetchOptions();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Asset Assignments
          </h2>
          <p className="text-sm text-slate-500">
            ចាត់ចែង និងតាមដានទ្រព្យសម្បត្តិរបស់បុគ្គលិក
          </p>
        </div>

        <Link
          href="/assignments/history"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <span>Assignment History</span>
        </Link>
      </div>

      {message && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
          {message}
        </div>
      )}

      {/* Form Assign */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-semibold text-slate-900">Assign New Asset</h3>
        <form
          onSubmit={handleAssign}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <select
            value={selectedAsset}
            onChange={(e) => setSelectedAsset(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">-- ជ្រើសរើស Asset ទំនេរ --</option>
            {assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>

          <select
            value={selectedEmployee}
            onChange={(e) => setSelectedEmployee(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">-- ជ្រើសរើស Employee --</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note (optional)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4272B8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#355F9C] disabled:opacity-60 sm:col-span-3"
          >
            <UserCheck className="h-4 w-4" />
            <span>{submitting ? "កំពុងរក្សាទុក..." : "Assign Asset"}</span>
          </button>
        </form>
      </section>

      {/* Table Assignments */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        {loading ? (
          <div className="py-6 text-center text-sm text-slate-500">
            Loading...
          </div>
        ) : assignments.length === 0 ? (
          <div className="py-6 text-center text-sm text-slate-500">
            No assignments found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3">Asset</th>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Assigned Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {assignments.map((asg) => (
                  <tr key={asg.id}>
                    <td className="px-4 py-3 font-mono text-xs">
                      {asg.assetId} — {asg.assetDescription}
                    </td>
                    <td className="px-4 py-3">
                      {asg.employeeId} ({asg.employeeName})
                    </td>
                    <td className="px-4 py-3">{asg.assignedDate}</td>
                    <td className="px-4 py-3 capitalize">{asg.status}</td>
                    <td className="px-4 py-3">
                      {asg.status === "assigned" && (
                        <button
                          type="button"
                          onClick={() => handleReturn(asg.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 hover:bg-amber-100"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Return
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}