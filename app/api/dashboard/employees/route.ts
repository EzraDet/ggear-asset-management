import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const branch = searchParams.get("branch");
    const department = searchParams.get("department");
    const q = searchParams.get("q");

    const conditions: string[] = [];
    const values: any[] = [];

    if (branch && branch !== "all") {
      values.push(branch);
      conditions.push(`b.code = $${values.length}`);
    }
    if (department && department !== "all") {
      values.push(department);
      conditions.push(`d.code = $${values.length}`);
    }
    if (q) {
      values.push(`%${q}%`);
      conditions.push(
        `(e.employee_code ILIKE $${values.length} OR e.name ILIKE $${values.length} OR e.job_title ILIKE $${values.length})`
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const empSql = `
      SELECT
        e.id,
        e.employee_code AS "employeeId",
        e.name,
        e.job_title AS "jobTitle",
        e.location,
        e.contact,
        b.code AS branch,
        d.code AS department
      FROM employees e
      LEFT JOIN branches b ON e.branch_id = b.id
      LEFT JOIN departments d ON e.department_id = d.id
      ${whereClause}
      ORDER BY e.id ASC
    `;

    const empResult = await query(empSql, values);

    const employees = await Promise.all(
      empResult.rows.map(async (emp) => {
        const assignResult = await query(
          `SELECT a.asset_code AS "assetId", c.name AS category, a.description, asg.status
           FROM assignments asg
           JOIN assets a ON asg.asset_id = a.id
           LEFT JOIN asset_categories c ON a.category_id = c.id
           WHERE asg.employee_id = $1`,
          [emp.id]
        );

        const currentAssignments = assignResult.rows
          .filter((r) => r.status === "assigned")
          .map((r) => ({ ...r, status: r.status.toLowerCase() }));

        const assignmentHistory = assignResult.rows
          .filter((r) => r.status !== "assigned")
          .map((r) => ({ ...r, status: r.status.toLowerCase() }));

        return {
          ...emp,
          currentAssignedCount: currentAssignments.length,
          currentAssignments,
          assignmentHistory,
        };
      })
    );

    return NextResponse.json({ employees });
  } catch (error) {
    console.error("Employees API error:", error);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}