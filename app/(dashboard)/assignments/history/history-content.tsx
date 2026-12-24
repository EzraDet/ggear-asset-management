"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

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

export default function AssignmentHistoryContent() {
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetch("/api/assignments?status=returned")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.assignments)) {
          setAssignments(data.assignments);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Assignment History
          </h2>
          <p className="text-sm text-slate-500">
            ប្រវត្តិនៃការទទួល និងចាត់ចែងទ្រព្យសម្បត្តិវិញ
          </p>
        </div>

        <Link
          href="/assignments"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Assignments</span>
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading history...
          </div>
        ) : assignments.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            No returned assignments found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th className="px-4 py-3 font-semibold">Asset</th>
                  <th className="px-4 py-3 font-semibold">Employee</th>
                  <th className="px-4 py-3 font-semibold">Branch</th>
                  <th className="px-4 py-3 font-semibold">Assigned Date</th>
                  <th className="px-4 py-3 font-semibold">Returned Date</th>
                  <th className="px-4 py-3 font-semibold">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {assignments.map((asg) => (
                  <tr key={asg.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                      {asg.assetId} — {asg.assetDescription}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {asg.employeeId} ({asg.employeeName})
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {asg.branch ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {asg.assignedDate}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {asg.returnedDate ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {asg.note ?? "-"}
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