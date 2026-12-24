"use client";

import { useEffect, useState } from "react";
import { PlusCircle, Trash2 } from "lucide-react";

interface EmployeeRow {
  id: number;
  employeeId: string;
  name: string;
  jobTitle: string | null;
  location: string | null;
  contact: string | null;
  branch: string | null;
  department: string | null;
}

export default function EmployeesContent() {
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    employeeId: "",
    name: "",
    jobTitle: "",
    location: "",
    contact: "",
    branch: "head-office",
    department: "finance",
  });

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/employees");
      const contentType = res.headers.get("content-type") || "";

      if (!res.ok || !contentType.includes("application/json")) {
        console.error("API returned non-JSON response:", res.status);
        setEmployees([]);
        return;
      }

      const data = await res.json();
      if (Array.isArray(data.employees)) setEmployees(data.employees);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("API returned non-JSON response");
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create employee");

      setMessage("បង្កើតបុគ្គលិកដោយជោគជ័យ!");
      setForm({
        employeeId: "",
        name: "",
        jobTitle: "",
        location: "",
        contact: "",
        branch: "head-office",
        department: "finance",
      });
      fetchEmployees();
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("តើអ្នកប្រាកដថាចង់លុបបុគ្គលិកនេះឬទេ?")) return;

    try {
      const res = await fetch(`/api/employees/${id}`, { method: "DELETE" });
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("API returned non-JSON response");
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");
      fetchEmployees();
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Employees</h2>
        <p className="text-sm text-slate-500">
          គ្រប់គ្រងបញ្ជីបុគ្គលិក (បង្កើត និងលុប)
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
          {message}
        </div>
      )}

      {/* Form Create */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-semibold text-slate-900">Create New Employee</h3>
        <form
          onSubmit={handleCreate}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            placeholder="Employee ID (EMP-003)"
            value={form.employeeId}
            onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Job Title"
            value={form.jobTitle}
            onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Contact"
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={form.branch}
            onChange={(e) => setForm({ ...form, branch: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="head-office">Head Office</option>
            <option value="chbar-ampov">Chbar Ampov</option>
          </select>
          <select
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="finance">Finance</option>
            <option value="it">IT</option>
            <option value="hr-admin">HR & Admin</option>
          </select>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4272B8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#355F9C] sm:col-span-3"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Create Employee</span>
          </button>
        </form>
      </section>

      {/* Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        {loading ? (
          <div className="py-6 text-center text-sm text-slate-500">
            Loading...
          </div>
        ) : employees.length === 0 ? (
          <div className="py-6 text-center text-sm text-slate-500">
            No employees found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3">Employee ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Job Title</th>
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="px-4 py-3 font-mono text-xs">
                      {emp.employeeId}
                    </td>
                    <td className="px-4 py-3 font-medium">{emp.name}</td>
                    <td className="px-4 py-3">{emp.jobTitle ?? "-"}</td>
                    <td className="px-4 py-3">{emp.branch ?? "-"}</td>
                    <td className="px-4 py-3">{emp.department ?? "-"}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleDelete(emp.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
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